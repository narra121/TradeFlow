// TradeQut Sync for MT4: read-only, posts closed tickets to TradeQut with a user API key.
// Protocol: TradeQut-Research/auto-import/build/CONTRACT.md §3, §4, §8.
#property copyright "TradeQut"
#property link      "https://tradequt.com/sync/mt4"
#property version   "1.00"
#property description "Sends your closed MT4 trades to your TradeQut journal. Read-only: places, changes and closes no orders."
#property strict

#define ADDON_VERSION     "1.0.0"
#define PLATFORM          "mt4"
#define PAGE_SIZE         100
#define MAX_PAGES_PER_TICK 30
#define SETTLE_SECONDS    60
#define DEFAULT_WINDOW_S  (7*86400)
#define LOCK_STALE_S      180
#define NO_OFFSET         (-99999)
#define LIVE_STEPS        3
#define LIVE_TOLERANCE_S  3

input string ApiKey   = "";                          // API key from TradeQut Settings > Connections
input string BaseUrl  = "https://api.tradequt.com";  // Use https://api-dev.tradequt.com only for testing
input bool   SelfTest = false;                       // Print the JSON for fixed tickets and exit

// One closed MT4 ticket, times already in UTC.
struct TQClosed
  {
   long     ticket;
   string   symbol;
   bool     isBuy;
   double   lots;
   double   contractSize;   // 0 = unknown, sent as null
   double   entry;
   double   exitPrice;
   datetime openUtc;
   datetime closeUtc;
   double   profit;         // before commission and swap
   double   commission;
   double   swap;
   double   stopLoss;       // 0 = none, sent as null
   double   takeProfit;     // 0 = none, sent as null
  };

string   g_base;
string   g_key;
string   g_lockName;
string   g_status       = "Starting";
string   g_accountName  = "";
string   g_lastError    = "";
datetime g_lastSyncLocal = 0;
datetime g_nextRunLocal  = 0;
datetime g_pausedUntil   = 0;
int      g_minInterval   = 60;
int      g_offsetSec     = 0;      // broker server clock minus UTC
bool     g_offsetKnown   = false;

// TimeCurrent() is the last quote's time, so it says nothing about "now" while the market is closed, and it jumps
// when the terminal connects. It counts as live only after LIVE_STEPS consecutive changes that match the PC clock.
datetime g_prevTc    = 0;
datetime g_prevLocal = 0;
int      g_liveSteps = 0;
datetime g_refServer = 0;
datetime g_refLocal  = 0;
bool     g_refValid  = false;
int      g_sent = 0, g_duplicate = 0, g_other = 0;   // last sweep
int      g_created = 0;                               // since the EA started

// Resume point for a sweep that needed more than MAX_PAGES_PER_TICK pages.
string   g_curMarker = "";
datetime g_curClose  = 0;
long     g_curTicket = 0;

string JsonEscape(const string s)
  {
   string out = "";
   int n = StringLen(s);
   for(int i = 0; i < n; i++)
     {
      ushort c = StringGetCharacter(s, i);
      if(c == '"')       out += "\\\"";
      else if(c == '\\') out += "\\\\";
      else if(c == '\n') out += "\\n";
      else if(c == '\r') out += "\\r";
      else if(c == '\t') out += "\\t";
      else if(c < 32)    out += StringFormat("\\u%04x", c);
      else               out += ShortToString(c);
     }
   return out;
  }

string JStr(const string s) { return "\"" + JsonEscape(s) + "\""; }

// Shortest decimal form, at most 8 places, '.' separator regardless of locale.
string JNum(const double v)
  {
   string s = DoubleToString(v, 8);
   if(StringFind(s, ".") >= 0)
     {
      int n = StringLen(s);
      while(n > 0 && StringGetCharacter(s, n - 1) == '0')
         n--;
      if(StringGetCharacter(s, n - 1) == '.')
         n--;
      s = StringSubstr(s, 0, n);
     }
   if(s == "-0")
      s = "0";
   return s;
  }

string JNumOrNull(const double v, const bool isNull) { return isNull ? "null" : JNum(v); }

string IsoUtc(const datetime t)
  {
   return StringFormat("%04d-%02d-%02dT%02d:%02d:%02dZ", TimeYear(t), TimeMonth(t), TimeDay(t), TimeHour(t), TimeMinute(t), TimeSeconds(t));
  }

// Reads the first 19 characters of an ISO-8601 UTC instant; 0 when it does not parse.
datetime ParseIsoUtc(const string iso)
  {
   if(StringLen(iso) < 19 || StringGetCharacter(iso, 4) != '-' || StringGetCharacter(iso, 10) != 'T')
      return 0;
   int y = (int)StringToInteger(StringSubstr(iso, 0, 4));
   if(y <= 1970)
      return 0;
   string s = StringSubstr(iso, 0, 4) + "." + StringSubstr(iso, 5, 2) + "." + StringSubstr(iso, 8, 2) + " " + StringSubstr(iso, 11, 8);
   return StringToTime(s);
  }

// Server clock minus UTC, rounded to the 15 minutes real time zones use.
int RoundOffsetSec(const int diffSec)
  {
   int q = 900;
   int r = (int)MathRound((double)diffSec / q);
   return r * q;
  }

// refServer was the broker clock when the PC clock read refLocal; utcNow is the true UTC now (from the backend).
int EstimateOffsetSec(const datetime refServer, const datetime refLocal, const datetime localNow, const datetime utcNow)
  {
   datetime serverNow = refServer + (localNow - refLocal);
   return RoundOffsetSec((int)(serverNow - utcNow));
  }

// True when the broker clock advanced by the same amount as the PC clock, i.e. both steps are real time.
bool IsLiveStep(const datetime tcPrev, const datetime tcNow, const datetime localPrev, const datetime localNow)
  {
   long dLocal = (long)(localNow - localPrev);
   long dTc = (long)(tcNow - tcPrev);
   return dLocal > 0 && MathAbs(dTc - dLocal) <= LIVE_TOLERANCE_S;
  }

// Real broker clocks run from UTC-12 to UTC+14.
bool OffsetPlausible(const int offsetSec) { return offsetSec >= -12 * 3600 && offsetSec <= 14 * 3600; }

string BuildClosedItemJson(const TQClosed &c)
  {
   string t = IntegerToString(c.ticket);
   return "{\"kind\":\"closed\",\"ref\":" + JStr(t) + ",\"positionId\":" + JStr(t)
          + ",\"symbol\":" + JStr(c.symbol)
          + ",\"side\":\"" + (c.isBuy ? "BUY" : "SELL") + "\""
          + ",\"volume\":" + JNum(c.lots)
          + ",\"contractSize\":" + JNumOrNull(c.contractSize, c.contractSize <= 0)
          + ",\"entryPrice\":" + JNum(c.entry)
          + ",\"exitPrice\":" + JNum(c.exitPrice)
          + ",\"openTime\":\"" + IsoUtc(c.openUtc) + "\""
          + ",\"closeTime\":\"" + IsoUtc(c.closeUtc) + "\""
          + ",\"grossProfit\":" + JNum(c.profit)
          + ",\"commission\":" + JNum(c.commission)
          + ",\"swap\":" + JNum(c.swap)
          + ",\"fee\":0"
          + ",\"stopLoss\":" + JNumOrNull(c.stopLoss, c.stopLoss <= 0)
          + ",\"takeProfit\":" + JNumOrNull(c.takeProfit, c.takeProfit <= 0)
          + "}";
  }

string BuildTradesBody(const string server, const string account, const bool backfillComplete, const string itemsJson)
  {
   return "{\"platform\":\"" + PLATFORM + "\",\"brokerServer\":" + JStr(server)
          + ",\"brokerAccount\":" + JStr(account)
          + ",\"backfillComplete\":" + (backfillComplete ? "true" : "false")
          + ",\"items\":[" + itemsJson + "]}";
  }

// offsetMin == NO_OFFSET leaves the optional field out.
string BuildHeartbeatBody(const string server, const string account, const string brokerName, const string currency, const int offsetMin)
  {
   return "{\"platform\":\"" + PLATFORM + "\",\"addonVersion\":\"" + ADDON_VERSION + "\""
          + ",\"brokerServer\":" + JStr(server)
          + ",\"brokerAccount\":" + JStr(account)
          + ",\"brokerName\":" + JStr(brokerName)
          + ",\"accountCurrency\":" + JStr(currency)
          + (offsetMin == NO_OFFSET ? "" : ",\"serverUtcOffsetMin\":" + IntegerToString(offsetMin)) + "}";
  }

// First value of "key" as text; "" when the key is absent or null.
string JsonField(const string body, const string key)
  {
   string pat = "\"" + key + "\"";
   int p = StringFind(body, pat);
   if(p < 0)
      return "";
   int n = StringLen(body);
   p += StringLen(pat);
   while(p < n && (StringGetCharacter(body, p) == ' ' || StringGetCharacter(body, p) == ':'))
      p++;
   if(p >= n)
      return "";
   string out = "";
   if(StringGetCharacter(body, p) == '"')
     {
      for(p++; p < n; p++)
        {
         ushort c = StringGetCharacter(body, p);
         if(c == '\\' && p + 1 < n)
           {
            p++;
            out += ShortToString(StringGetCharacter(body, p));
            continue;
           }
         if(c == '"')
            break;
         out += ShortToString(c);
        }
      return out;
     }
   for(; p < n; p++)
     {
      ushort c = StringGetCharacter(body, p);
      if(c == ',' || c == '}' || c == ']')
         break;
      out += ShortToString(c);
     }
   return out == "null" ? "" : out;
  }

int CountOf(const string body, const string needle)
  {
   int cnt = 0, p = 0, step = StringLen(needle);
   while((p = StringFind(body, needle, p)) >= 0)
     {
      cnt++;
      p += step;
     }
   return cnt;
  }

int RetryAfterSeconds(const string headers)
  {
   string h = headers;
   StringToLower(h);
   int p = StringFind(h, "retry-after:");
   if(p < 0)
      return 60;
   int v = (int)StringToInteger(StringSubstr(h, p + 12, 10));
   return (v < 1) ? 60 : (v > 3600 ? 3600 : v);
  }

datetime ServerToUtc(const datetime serverTime, const int offsetSec) { return serverTime - offsetSec; }
datetime UtcToServer(const datetime utc, const int offsetSec)       { return utc + offsetSec; }

// Loads one closed ticket from the history pool; false for balance rows, pending orders and zero-lot rows.
bool ReadClosedTicket(const int ticket, const int offsetSec, TQClosed &c)
  {
   if(!OrderSelect(ticket, SELECT_BY_TICKET, MODE_HISTORY))
      return false;
   int type = OrderType();
   if(type != OP_BUY && type != OP_SELL)
      return false;
   if(OrderCloseTime() == 0 || OrderLots() <= 0)
      return false;
   c.ticket       = OrderTicket();
   c.symbol       = OrderSymbol();
   c.isBuy        = (type == OP_BUY);
   c.lots         = OrderLots();
   ResetLastError();
   c.contractSize = MarketInfo(c.symbol, MODE_LOTSIZE);
   c.entry        = OrderOpenPrice();
   c.exitPrice    = OrderClosePrice();
   c.openUtc      = ServerToUtc(OrderOpenTime(), offsetSec);
   c.closeUtc     = ServerToUtc(OrderCloseTime(), offsetSec);
   c.profit       = OrderProfit();
   c.commission   = OrderCommission();
   c.swap         = OrderSwap();
   c.stopLoss     = OrderStopLoss();
   c.takeProfit   = OrderTakeProfit();
   return true;
  }

// Fills pairs[i] = {closeTime (server), ticket} for settled tickets in [fromServer, toServer], oldest first.
int CollectClosed(const datetime fromServer, const datetime toServer, double &pairs[][2])
  {
   int total = OrdersHistoryTotal();
   int n = 0;
   ArrayResize(pairs, total);
   for(int i = 0; i < total; i++)
     {
      if(!OrderSelect(i, SELECT_BY_POS, MODE_HISTORY))
         continue;
      int type = OrderType();
      if((type != OP_BUY && type != OP_SELL) || OrderLots() <= 0)
         continue;
      datetime ct = OrderCloseTime();
      if(ct == 0 || ct < fromServer || ct > toServer)
         continue;
      pairs[n][0] = (double)ct;
      pairs[n][1] = (double)OrderTicket();
      n++;
     }
   ArrayResize(pairs, n);
   if(n > 1)
      ArraySort(pairs);
   return n;
  }

// An account with no closed ticket needs no time zone to report an empty history.
bool HasClosedTickets()
  {
   double pairs[][2];
   return CollectClosed(0, D'2037.01.01', pairs) > 0;
  }

// Returns the HTTP status, or -1 when WebRequest itself failed (err = GetLastError()).
int Post(const string path, const string body, string &response, string &respHeaders, int &err)
  {
   char data[], result[];
   int len = StringToCharArray(body, data, 0, WHOLE_ARRAY, CP_UTF8);
   ArrayResize(data, len - 1);
   string headers = "Content-Type: application/json\r\nAuthorization: Bearer " + g_key + "\r\n";
   ResetLastError();
   int code = WebRequest("POST", g_base + path, headers, 15000, data, result, respHeaders);
   err = (code == -1) ? GetLastError() : 0;
   response = CharArrayToString(result, 0, WHOLE_ARRAY, CP_UTF8);
   return code;
  }

void ShowStatus(const string state)
  {
   if(state != g_status)
      Print("TradeQut Sync: ", state, g_lastError != "" ? " [" + g_lastError + "]" : "");
   g_status = state;
   string s = "TradeQut Sync " + ADDON_VERSION + " (read-only)\n";
   s += "State: " + g_status + "\n";
   if(g_accountName != "")
      s += "TradeQut account: " + g_accountName + "\n";
   s += "Last sync: " + (g_lastSyncLocal == 0 ? "never" : TimeToString(g_lastSyncLocal, TIME_DATE | TIME_SECONDS)) + " (PC time)\n";
   s += "Last sweep: sent " + IntegerToString(g_sent) + ", duplicate " + IntegerToString(g_duplicate) + ", other " + IntegerToString(g_other)
        + " | created since start: " + IntegerToString(g_created) + "\n";
   if(g_lastError != "")
      s += "Last error: " + g_lastError + "\n";
   Comment(s);
  }

string WebRequestHelp(const int err)
  {
   if(err == 4060)
      return "WebRequest blocked. Add " + g_base + " in Tools > Options > Expert Advisors > Allow WebRequest for listed URL (error " + IntegerToString(err) + ")";
   return "Network error " + IntegerToString(err) + " calling " + g_base;
  }

// Sends one page; returns true when the page was accepted.
bool SendPage(const string itemsJson, const int itemCount, const bool backfillComplete, string &connStatus)
  {
   string body = BuildTradesBody(AccountServer(), IntegerToString(AccountNumber()), backfillComplete, itemsJson);
   string resp, hdr;
   int err;
   int code = Post("/v1/ingest/trades", body, resp, hdr, err);
   if(code == -1)
     {
      g_lastError = WebRequestHelp(err);
      ShowStatus("Offline, will retry");
      return false;
     }
   if(code == 401)
     {
      g_lastError = "";
      ShowStatus("API key rejected; paste a key from Settings > Connections");
      return false;
     }
   if(code == 429)
     {
      g_pausedUntil = TimeLocal() + RetryAfterSeconds(hdr);
      ShowStatus("Rate limited, waiting");
      return false;
     }
   if(code == 402)
     {
      connStatus = "plan_required";
      return false;
     }
   if(code == 409)
     {
      string c = JsonField(resp, "code");
      connStatus = (c == "CONNECTION_IGNORED") ? "ignored" : (c == "CONNECTION_DISCONNECTED" ? "disconnected" : "pending");
      return false;
     }
   if(code < 200 || code >= 300)
     {
      g_lastError = "HTTP " + IntegerToString(code) + " " + JsonField(resp, "code");
      ShowStatus("Server error, will retry");
      return false;
     }
   int created = CountOf(resp, "\"status\":\"created\"");
   int dup     = CountOf(resp, "\"status\":\"duplicate\"");
   g_sent     += itemCount;
   g_created  += created;
   g_duplicate += dup;
   g_other    += itemCount - created - dup;
   if(CountOf(resp, "\"status\":\"rejected\"") > 0)
      g_lastError = "Rejected: " + JsonField(resp, "error");
   return true;
  }

void SyncHistory(const string backfillFrom, const datetime utcNow)
  {
   datetime nowServer = UtcToServer(utcNow, g_offsetSec);
   datetime backfillUtc = ParseIsoUtc(backfillFrom);
   bool backfill = (backfillFrom != "");
   datetime fromServer = backfill ? UtcToServer(backfillUtc, g_offsetSec) : nowServer - DEFAULT_WINDOW_S;
   string marker = backfill ? backfillFrom : "window";
   if(marker != g_curMarker)
     {
      g_curMarker = marker;
      g_curClose = 0;
      g_curTicket = 0;
     }
   double pairs[][2];
   int n = CollectClosed(fromServer, nowServer - SETTLE_SECONDS, pairs);
   int start = 0;
   if(g_curClose != 0)
      while(start < n && ((datetime)pairs[start][0] < g_curClose || ((datetime)pairs[start][0] == g_curClose && (long)pairs[start][1] <= g_curTicket)))
         start++;
   if(start == 0)
     {
      g_sent = 0;
      g_duplicate = 0;
      g_other = 0;
      g_lastError = "";
     }
   int pages = 0;
   string connStatus = "";
   int i = start;
   bool completeSent = false;
   while(pages < MAX_PAGES_PER_TICK && (i < n || (backfill && !completeSent)))
     {
      string items = "";
      int cnt = 0;
      int last = i;
      for(; last < n && cnt < PAGE_SIZE; last++)
        {
         TQClosed c;
         if(!ReadClosedTicket((int)pairs[last][1], g_offsetSec, c))
            continue;
         items += (cnt > 0 ? "," : "") + BuildClosedItemJson(c);
         cnt++;
        }
      bool isLast = (last >= n);
      if(cnt > 0 || (backfill && isLast))
        {
         if(!SendPage(items, cnt, backfill && isLast, connStatus))
           {
            if(connStatus == "plan_required")
               ShowStatus("Sync paused: TradeQut Pro needed");
            else if(connStatus == "ignored")
               ShowStatus("Account ignored in TradeQut (Settings > Connections)");
            else if(connStatus == "disconnected")
               ShowStatus("Account disconnected in TradeQut (Settings > Connections)");
            else if(connStatus == "pending")
               ShowStatus("Open TradeQut > Settings > Connections to connect this account");
            return;
           }
        }
      if(backfill && isLast)
         completeSent = true;
      pages++;
      i = last;
      if(i > 0)
        {
         g_curClose = (datetime)pairs[i - 1][0];
         g_curTicket = (long)pairs[i - 1][1];
        }
     }
   if(i >= n)
     {
      g_curClose = 0;
      g_curTicket = 0;
     }
   g_lastSyncLocal = TimeLocal();
   ShowStatus(i >= n ? "Synced" : "Syncing history (" + IntegerToString(n - i) + " tickets left)");
  }

void Cycle()
  {
   if(!IsConnected() || AccountServer() == "" || AccountNumber() == 0)
     {
      ShowStatus("Waiting for the broker connection");
      return;
     }
   string server = AccountServer();
   string body = BuildHeartbeatBody(server, IntegerToString(AccountNumber()), AccountCompany(), AccountCurrency(), g_offsetKnown ? g_offsetSec / 60 : NO_OFFSET);
   string resp, hdr;
   int err;
   int code = Post("/v1/ingest/heartbeat", body, resp, hdr, err);
   if(code == -1)
     {
      g_lastError = WebRequestHelp(err);
      ShowStatus("Offline, will retry");
      return;
     }
   if(code == 401)
     {
      g_lastError = "";
      ShowStatus("API key rejected; paste a key from Settings > Connections");
      return;
     }
   if(code == 429)
     {
      g_pausedUntil = TimeLocal() + RetryAfterSeconds(hdr);
      ShowStatus("Rate limited, waiting");
      return;
     }
   if(code < 200 || code >= 300)
     {
      g_lastError = "HTTP " + IntegerToString(code) + " " + JsonField(resp, "code");
      ShowStatus("Server error, will retry");
      return;
     }
   g_lastError = "";
   string status = JsonField(resp, "connectionStatus");
   g_accountName = JsonField(resp, "accountName");
   int minInt = (int)StringToInteger(JsonField(resp, "minIntervalSec"));
   g_minInterval = (minInt >= 60) ? minInt : 60;
   datetime utcNow = ParseIsoUtc(JsonField(resp, "serverTime"));
   if(utcNow == 0)
      utcNow = TimeGMT();
   if(g_refValid)
     {
      int off = EstimateOffsetSec(g_refServer, g_refLocal, TimeLocal(), utcNow);
      if(OffsetPlausible(off))
        {
         g_offsetSec = off;
         g_offsetKnown = true;
         GlobalVariableSet(OffsetVarName(), g_offsetSec);
        }
     }
   if(status == "bound" && !g_offsetKnown && !HasClosedTickets())
      SyncHistory(JsonField(resp, "backfillFrom"), utcNow);
   else if(status == "bound" && !g_offsetKnown)
      ShowStatus("Waiting for the first price tick to learn the broker's time zone");
   else if(status == "bound")
      SyncHistory(JsonField(resp, "backfillFrom"), utcNow);
   else if(status == "pending")
      ShowStatus("Open TradeQut > Settings > Connections to connect this account");
   else if(status == "ignored")
      ShowStatus("Account ignored in TradeQut (Settings > Connections)");
   else if(status == "disconnected")
      ShowStatus("Account disconnected in TradeQut (Settings > Connections)");
   else if(status == "plan_required")
      ShowStatus("Sync paused: TradeQut Pro needed");
   else
      ShowStatus("Unexpected status '" + status + "', will retry");
  }

string OffsetVarName() { return "TQSYNC_OFFSET_" + IntegerToString(AccountNumber()); }

// Called every second from OnTimer.
void TrackServerClock()
  {
   datetime tc = TimeCurrent();
   datetime now = TimeLocal();
   if(tc != g_prevTc)
     {
      g_liveSteps = IsLiveStep(g_prevTc, tc, g_prevLocal, now) ? g_liveSteps + 1 : 0;
      g_prevTc = tc;
      g_prevLocal = now;
      if(g_liveSteps >= LIVE_STEPS)
        {
         g_refServer = tc;
         g_refLocal = now;
         g_refValid = true;
        }
     }
  }

bool AcquireLock()
  {
   string name = "TQSYNC_" + IntegerToString(AccountNumber());
   string owner = name + "_chart";
   if(GlobalVariableCheck(name))
     {
      bool fresh = (TimeLocal() - (datetime)GlobalVariableGet(name)) < LOCK_STALE_S;
      bool mine = GlobalVariableCheck(owner) && (long)GlobalVariableGet(owner) == ChartID();
      if(fresh && !mine)
         return false;
     }
   GlobalVariableTemp(name);
   GlobalVariableSet(name, (double)TimeLocal());
   GlobalVariableTemp(owner);
   GlobalVariableSet(owner, (double)ChartID());
   g_lockName = name;
   return true;
  }

void RefreshLock()
  {
   if(g_lockName != "")
      GlobalVariableSet(g_lockName, (double)TimeLocal());
  }

void ReleaseLock()
  {
   if(g_lockName == "")
      return;
   if(GlobalVariableCheck(g_lockName + "_chart") && (long)GlobalVariableGet(g_lockName + "_chart") == ChartID())
     {
      GlobalVariableDel(g_lockName);
      GlobalVariableDel(g_lockName + "_chart");
     }
  }

int g_fail = 0;

void Check(const string name, const string got, const string want)
  {
   bool ok = (got == want);
   if(!ok)
      g_fail++;
   Print(ok ? "PASS " : "FAIL ", name, ok ? "" : " got [" + got + "] want [" + want + "]");
  }

void RunSelfTest()
  {
   Print("TradeQut Sync SelfTest ", ADDON_VERSION, " ----");
   TQClosed a;
   a.ticket = 123456; a.symbol = "EURUSD"; a.isBuy = true; a.lots = 0.1; a.contractSize = 100000;
   a.entry = 1.0812; a.exitPrice = 1.0850; a.openUtc = D'2026.12.01 09:00:00'; a.closeUtc = D'2026.12.01 11:30:00';
   a.profit = 38.0; a.commission = -0.7; a.swap = 0; a.stopLoss = 0; a.takeProfit = 0;
   TQClosed b;   // partial-close remainder: its own ticket with the "from #" comment, a different lot size
   b.ticket = 123457; b.symbol = "XAUUSD.m"; b.isBuy = false; b.lots = 0.03; b.contractSize = 0;
   b.entry = 2650.12; b.exitPrice = 2644.5; b.openUtc = D'2026.12.01 09:00:00'; b.closeUtc = D'2026.12.02 03:15:09';
   b.profit = -16.86; b.commission = -0.21; b.swap = -0.05; b.stopLoss = 2660.0; b.takeProfit = 2630.5;
   string ja = BuildClosedItemJson(a);
   string jb = BuildClosedItemJson(b);
   Print(ja);
   Print(jb);
   Check("closed BUY",
         ja,
         "{\"kind\":\"closed\",\"ref\":\"123456\",\"positionId\":\"123456\",\"symbol\":\"EURUSD\",\"side\":\"BUY\",\"volume\":0.1,\"contractSize\":100000,\"entryPrice\":1.0812,\"exitPrice\":1.085,\"openTime\":\"2026-12-01T09:00:00Z\",\"closeTime\":\"2026-12-01T11:30:00Z\",\"grossProfit\":38,\"commission\":-0.7,\"swap\":0,\"fee\":0,\"stopLoss\":null,\"takeProfit\":null}");
   Check("closed SELL null contract, sl/tp",
         jb,
         "{\"kind\":\"closed\",\"ref\":\"123457\",\"positionId\":\"123457\",\"symbol\":\"XAUUSD.m\",\"side\":\"SELL\",\"volume\":0.03,\"contractSize\":null,\"entryPrice\":2650.12,\"exitPrice\":2644.5,\"openTime\":\"2026-12-01T09:00:00Z\",\"closeTime\":\"2026-12-02T03:15:09Z\",\"grossProfit\":-16.86,\"commission\":-0.21,\"swap\":-0.05,\"fee\":0,\"stopLoss\":2660,\"takeProfit\":2630.5}");
   string body = BuildTradesBody("ICMarketsSC-Live07", "5012345", true, ja + "," + jb);
   Print(body);
   Check("trades envelope", StringSubstr(body, 0, 120),
         "{\"platform\":\"mt4\",\"brokerServer\":\"ICMarketsSC-Live07\",\"brokerAccount\":\"5012345\",\"backfillComplete\":true,\"items\":[{\"kind\"");
   string emptyBody = BuildTradesBody("ICMarketsSC-Live07", "5012345", true, "");
   Print(emptyBody);
   Check("empty backfill page", emptyBody,
         "{\"platform\":\"mt4\",\"brokerServer\":\"ICMarketsSC-Live07\",\"brokerAccount\":\"5012345\",\"backfillComplete\":true,\"items\":[]}");
   string hb = BuildHeartbeatBody("ICMarketsSC-Live07", "5012345", "Raw \"Trading\" Ltd", "USD", 120);
   Print(hb);
   Check("heartbeat", hb,
         "{\"platform\":\"mt4\",\"addonVersion\":\"1.0.0\",\"brokerServer\":\"ICMarketsSC-Live07\",\"brokerAccount\":\"5012345\",\"brokerName\":\"Raw \\\"Trading\\\" Ltd\",\"accountCurrency\":\"USD\",\"serverUtcOffsetMin\":120}");
   Check("escape control", JsonEscape("a\\b\tc"), "a\\\\b\\tc");
   Check("JNum trims", JNum(100000.0) + "|" + JNum(0.30000000000000004) + "|" + JNum(-0.0), "100000|0.3|0");
   Check("server to UTC", IsoUtc(ServerToUtc(D'2026.12.01 11:00:00', 7200)), "2026-12-01T09:00:00Z");
   Check("UTC to server", TimeToString(UtcToServer(D'2026.12.01 09:00:00', -18000), TIME_DATE | TIME_SECONDS), "2026.12.01 04:00:00");
   Check("offset rounds to 15 min", IntegerToString(RoundOffsetSec(7200 + 40)) + "|" + IntegerToString(RoundOffsetSec(-18000 - 200)), "7200|-18000");
   Check("estimate offset", IntegerToString(EstimateOffsetSec(D'2026.12.01 12:00:00', D'2026.12.01 08:00:00', D'2026.12.01 08:05:00', D'2026.12.01 10:05:03')), "7200");
   Check("live step: real ticks", (IsLiveStep(D'2026.12.07 22:00:01', D'2026.12.07 22:00:03', D'2026.12.07 20:00:10', D'2026.12.07 20:00:12') ? "live" : "stale"), "live");
   Check("live step: weekend snapshot jump", (IsLiveStep(D'2011.04.14 16:24:53', D'2026.12.04 23:59:57', D'2026.12.06 20:50:00', D'2026.12.06 20:50:01') ? "live" : "stale"), "stale");
   Check("offset plausible", (OffsetPlausible(7200) ? "y" : "n") + (OffsetPlausible(-39 * 3600) ? "y" : "n") + (OffsetPlausible(-18000) ? "y" : "n"), "yny");
   Check("parse ISO", IsoUtc(ParseIsoUtc("2026-12-06T10:00:00.000Z")), "2026-12-06T10:00:00Z");
   Check("parse epoch start", IntegerToString((int)ParseIsoUtc("1970-01-01T00:00:00Z")), "0");
   string hbResp = "{\"success\":true,\"message\":\"ok\",\"data\":{\"connectionRef\":\"c_ab\",\"connectionStatus\":\"bound\",\"accountName\":\"IC Live\",\"backfillFrom\":null,\"minIntervalSec\":60,\"serverTime\":\"2026-12-06T10:00:00Z\"}}";
   Check("field string", JsonField(hbResp, "connectionStatus"), "bound");
   Check("field null", JsonField(hbResp, "backfillFrom"), "");
   Check("field number", JsonField(hbResp, "minIntervalSec"), "60");
   Check("field name", JsonField(hbResp, "accountName"), "IC Live");
   string trResp = "{\"success\":true,\"data\":{\"results\":[{\"ref\":\"1\",\"status\":\"created\",\"tradeId\":\"t1\"},{\"ref\":\"2\",\"status\":\"duplicate\",\"tradeId\":\"t2\"},{\"ref\":\"3\",\"status\":\"rejected\",\"error\":\"bad \\\"x\\\"\"}],\"connectionStatus\":\"bound\"}}";
   Check("count created/dup/rejected", IntegerToString(CountOf(trResp, "\"status\":\"created\"")) + IntegerToString(CountOf(trResp, "\"status\":\"duplicate\"")) + IntegerToString(CountOf(trResp, "\"status\":\"rejected\"")), "111");
   Check("field error unescape", JsonField(trResp, "error"), "bad \"x\"");
   Check("409 code", JsonField("{\"success\":false,\"error\":{\"code\":\"CONNECTION_PENDING\",\"message\":\"m\"}}", "code"), "CONNECTION_PENDING");
   Check("Retry-After", IntegerToString(RetryAfterSeconds("Content-Type: x\r\nRetry-After: 17\r\n")) + "|" + IntegerToString(RetryAfterSeconds("X: y")), "17|60");

   if(IsConnected())
     {
      int offset = RoundOffsetSec((int)(TimeCurrent() - TimeGMT()));
      double pairs[][2];
      int n = CollectClosed(0, TimeCurrent(), pairs);
      Print("History pool: ", OrdersHistoryTotal(), " rows, ", n, " closed BUY/SELL tickets, server UTC offset ", offset / 60, " min");
      for(int i = MathMax(0, n - 5); i < n; i++)
        {
         TQClosed c;
         if(ReadClosedTicket((int)pairs[i][1], offset, c))
            Print(BuildClosedItemJson(c));
        }
     }
   Print("TradeQut Sync SelfTest done: ", g_fail == 0 ? "ALL PASS" : IntegerToString(g_fail) + " FAILED");
  }

int OnInit()
  {
   if(SelfTest)
     {
      RunSelfTest();
      Comment("TradeQut Sync self-test finished. See the Experts tab.");
      return INIT_SUCCEEDED;
     }
   g_key = ApiKey;
   StringTrimLeft(g_key);
   StringTrimRight(g_key);
   if(StringFind(g_key, "tq_live_") != 0)
     {
      Alert("TradeQut Sync: paste an API key from TradeQut Settings > Connections (it starts with tq_live_).");
      return INIT_PARAMETERS_INCORRECT;
     }
   g_base = BaseUrl;
   StringTrimLeft(g_base);
   StringTrimRight(g_base);
   while(StringLen(g_base) > 0 && StringGetCharacter(g_base, StringLen(g_base) - 1) == '/')
      g_base = StringSubstr(g_base, 0, StringLen(g_base) - 1);
   if(StringFind(g_base, "https://") != 0)
     {
      Alert("TradeQut Sync: BaseUrl must start with https://");
      return INIT_PARAMETERS_INCORRECT;
     }
   if(AccountNumber() != 0 && !AcquireLock())
     {
      Alert("TradeQut Sync is already running on another chart for account ", AccountNumber(), ". Remove this copy.");
      return INIT_FAILED;
     }
   g_prevTc = TimeCurrent();
   g_prevLocal = TimeLocal();
   if(GlobalVariableCheck(OffsetVarName()) && OffsetPlausible((int)GlobalVariableGet(OffsetVarName())))
     {
      g_offsetSec = (int)GlobalVariableGet(OffsetVarName());
      g_offsetKnown = true;
     }
   ShowStatus("Starting");
   EventSetTimer(1);
   return INIT_SUCCEEDED;
  }

void OnDeinit(const int reason)
  {
   EventKillTimer();
   ReleaseLock();
   Comment("");
  }

void OnTimer()
  {
   if(SelfTest)
      return;
   if(g_lockName == "" && AccountNumber() != 0 && !AcquireLock())
     {
      ShowStatus("Another chart is already syncing this account");
      return;
     }
   RefreshLock();
   TrackServerClock();
   datetime now = TimeLocal();
   if(now < g_nextRunLocal || now < g_pausedUntil)
      return;
   g_nextRunLocal = now + g_minInterval;
   Cycle();
  }

void OnTick() {}
