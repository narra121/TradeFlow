// TradeQutSync: read-only MT5 add-on that posts closed positions to TradeQut (protocol: CONTRACT.md in TradeQut-Research/auto-import/build).
#property copyright   "TradeQut"
#property link        "https://tradequt.com"
#property version     "1.00"
#property description "Read-only. Posts closed positions to TradeQut. It never places, changes or closes an order."

#include <Generic\HashMap.mqh>

#define TQ_VERSION          "1.0.0"
#define TQ_PAGE_SIZE        100       // CONTRACT sec 4: at most 100 items per request
#define TQ_MAX_PAGES        10        // pages sent per timer tick; the rest go on the next tick (60 req/min per key)
#define TQ_SETTLE_SEC       60        // CONTRACT sec 8: only positions closed at least this long ago
#define TQ_WINDOW_SEC       604800    // 7 days in seconds
#define TQ_HTTP_TIMEOUT_MS  10000
#define TQ_EPS              1e-8

#ifndef TQ_NO_HOST   // tests include this file without the host handlers and inputs
input string ApiKey   = "";                          // API key from TradeQut Settings > Connections (tq_live_...)
input string BaseUrl  = "https://api.tradequt.com";  // use https://api-dev.tradequt.com only for testing
input bool   SelfTest = false;                       // print JSON for built-in sample deals, then stop
#endif

struct TqDeal
{
   ulong           ticket;
   datetime        time;        // server time
   ENUM_DEAL_TYPE  type;
   ENUM_DEAL_ENTRY entry;
   double          volume;
   double          price;
   double          commission;
   double          swap;
   double          fee;
   double          profit;
   double          sl;
   double          tp;
};

// One fully closed position leg: the unit CONTRACT sec 4 calls a ClosedItem.
struct TqItem
{
   string   ref;            // DEAL_POSITION_ID; a netting reversal's later legs get "-<n>"
   string   symbol;
   bool     buy;            // direction of the opening deal
   double   volume;         // lots
   double   contractSize;   // 0 = unknown, sent as null
   int      priceDigits;
   int      moneyDigits;
   double   entry;
   double   exit;
   datetime openTime;       // server time
   datetime closeTime;      // server time
   double   gross;
   double   commission;
   double   swap;
   double   fee;
   double   sl;
   double   tp;
};

struct TqLeg
{
   bool     active;
   bool     buy;
   double   inVol, inSum, outVol, outSum;   // sums are volume * price
   double   commission, swap, fee, profit, sl, tp;
   datetime tOpen, tClose;
   void Reset()
   {
      active = false; buy = false;
      inVol = 0; inSum = 0; outVol = 0; outSum = 0;
      commission = 0; swap = 0; fee = 0; profit = 0; sl = 0; tp = 0;
      tOpen = 0; tClose = 0;
   }
};

string   g_key = "";
string   g_base = "";
string   g_status = "Starting";
string   g_hint = "";
string   g_accountName = "";
int      g_offsetSec = 0;          // server time minus UTC
int      g_lastErr = 0;            // GetLastError() of the last failed WebRequest
datetime g_pauseUntil = 0;         // TimeLocal(); set by Retry-After
datetime g_lastSync = 0;           // TimeLocal()
int      g_sent = 0, g_created = 0, g_duplicate = 0, g_held = 0, g_rejected = 0;
double   g_token = 0;
CHashMap<string, bool> g_acked;    // refs answered in the current sweep; cleared when a sweep ends

string TqJsonEsc(const string s)
{
   string o = "";
   int n = StringLen(s);
   for(int i = 0; i < n; i++)
   {
      ushort c = StringGetCharacter(s, i);
      if(c == '"')       o += "\\\"";
      else if(c == '\\') o += "\\\\";
      else if(c < 32)    o += StringFormat("\\u%04x", c);
      else               o += ShortToString(c);
   }
   return o;
}

string TqNum(const double v, const int digits)
{
   string s = DoubleToString(v, digits);
   if(StringFind(s, ".") >= 0)
   {
      int e = StringLen(s);
      while(e > 1 && StringGetCharacter(s, e - 1) == '0') e--;
      if(e > 1 && StringGetCharacter(s, e - 1) == '.') e--;
      s = StringSubstr(s, 0, e);
   }
   if(s == "-0") s = "0";
   return s;
}

string TqIso(const datetime serverTime, const int offsetSec)
{
   MqlDateTime t;
   TimeToStruct(serverTime - offsetSec, t);
   return StringFormat("%04d-%02d-%02dT%02d:%02d:%02dZ", t.year, t.mon, t.day, t.hour, t.min, t.sec);
}

// "2026-12-06T10:00:00Z" -> UTC datetime; -1 when malformed.
datetime TqParseIso(const string s)
{
   if(StringLen(s) < 19 || StringGetCharacter(s, 10) != 'T') return -1;
   MqlDateTime t;
   t.year = (int)StringToInteger(StringSubstr(s, 0, 4));
   t.mon  = (int)StringToInteger(StringSubstr(s, 5, 2));
   t.day  = (int)StringToInteger(StringSubstr(s, 8, 2));
   t.hour = (int)StringToInteger(StringSubstr(s, 11, 2));
   t.min  = (int)StringToInteger(StringSubstr(s, 14, 2));
   t.sec  = (int)StringToInteger(StringSubstr(s, 17, 2));
   t.day_of_week = 0;
   t.day_of_year = 0;
   if(t.year < 1970) return 0;
   return StructToTime(t);
}

string TqItemJson(const TqItem &it, const int offsetSec)
{
   string cs = it.contractSize > 0 ? TqNum(it.contractSize, 8) : "null";
   string sl = it.sl > 0 ? TqNum(it.sl, it.priceDigits) : "null";
   string tp = it.tp > 0 ? TqNum(it.tp, it.priceDigits) : "null";
   return "{\"kind\":\"closed\",\"ref\":\"" + TqJsonEsc(it.ref) + "\",\"positionId\":\"" + TqJsonEsc(it.ref) +
          "\",\"symbol\":\"" + TqJsonEsc(it.symbol) + "\",\"side\":\"" + (it.buy ? "BUY" : "SELL") +
          "\",\"volume\":" + TqNum(it.volume, 8) + ",\"contractSize\":" + cs +
          ",\"entryPrice\":" + TqNum(it.entry, it.priceDigits) + ",\"exitPrice\":" + TqNum(it.exit, it.priceDigits) +
          ",\"openTime\":\"" + TqIso(it.openTime, offsetSec) + "\",\"closeTime\":\"" + TqIso(it.closeTime, offsetSec) +
          "\",\"grossProfit\":" + TqNum(it.gross, it.moneyDigits) + ",\"commission\":" + TqNum(it.commission, it.moneyDigits) +
          ",\"swap\":" + TqNum(it.swap, it.moneyDigits) + ",\"fee\":" + TqNum(it.fee, it.moneyDigits) +
          ",\"stopLoss\":" + sl + ",\"takeProfit\":" + tp + "}";
}

string TqTradesBody(const string server, const string account, const bool backfillComplete,
                    const TqItem &items[], const int start, const int count, const int offsetSec)
{
   string body = "{\"platform\":\"mt5\",\"brokerServer\":\"" + TqJsonEsc(server) + "\",\"brokerAccount\":\"" +
                 TqJsonEsc(account) + "\",\"backfillComplete\":" + (backfillComplete ? "true" : "false") + ",\"items\":[";
   for(int i = 0; i < count; i++)
      body += (i > 0 ? "," : "") + TqItemJson(items[start + i], offsetSec);
   return body + "]}";
}

// Value of the first "key" in json; "" when absent or null. Enough for the flat fields the API returns.
string TqJsonStr(const string json, const string key)
{
   string needle = "\"" + key + "\"";
   int p = StringFind(json, needle);
   if(p < 0) return "";
   p += StringLen(needle);
   int n = StringLen(json);
   while(p < n && (StringGetCharacter(json, p) == ' ' || StringGetCharacter(json, p) == ':')) p++;
   if(p >= n) return "";
   if(StringGetCharacter(json, p) != '"')
   {
      int e = p;
      while(e < n)
      {
         ushort c = StringGetCharacter(json, e);
         if(c == ',' || c == '}' || c == ']') break;
         e++;
      }
      string raw = StringSubstr(json, p, e - p);
      return raw == "null" ? "" : raw;
   }
   p++;
   string o = "";
   while(p < n)
   {
      ushort c = StringGetCharacter(json, p);
      if(c == '"') break;
      if(c == '\\' && p + 1 < n) { p++; c = StringGetCharacter(json, p); }
      o += ShortToString(c);
      p++;
   }
   return o;
}

// The objects of the array under key, each as raw JSON text.
int TqJsonObjects(const string json, const string key, string &objs[])
{
   ArrayResize(objs, 0);
   int p = StringFind(json, "\"" + key + "\"");
   if(p < 0) return 0;
   p = StringFind(json, "[", p);
   if(p < 0) return 0;
   int n = StringLen(json), depth = 0, start = -1, count = 0;
   bool inStr = false;
   for(int i = p + 1; i < n; i++)
   {
      ushort c = StringGetCharacter(json, i);
      if(inStr)
      {
         if(c == '\\') i++;
         else if(c == '"') inStr = false;
         continue;
      }
      if(c == '"') inStr = true;
      else if(c == '{') { if(depth == 0) start = i; depth++; }
      else if(c == '}')
      {
         depth--;
         if(depth == 0 && start >= 0)
         {
            ArrayResize(objs, count + 1, 64);
            objs[count++] = StringSubstr(json, start, i - start + 1);
         }
      }
      else if(c == ']' && depth == 0) break;
   }
   return count;
}

// Server-time start of the history window: the last 7 days, or backfillFrom (UTC ISO) when the server asks for one.
datetime TqWindowFrom(const string backfillFromIso, const datetime nowServer, const int offsetSec)
{
   if(backfillFromIso == "") return nowServer - TQ_WINDOW_SEC;
   datetime utc = TqParseIso(backfillFromIso);
   if(utc < 0) return nowServer - TQ_WINDOW_SEC;
   datetime from = utc + offsetSec;
   return from < 0 ? 0 : from;
}

bool TqSettled(const TqItem &it, const datetime cutoffServer)
{
   return it.closeTime <= cutoffServer;
}

int TqPageCount(const int items)
{
   return (items + TQ_PAGE_SIZE - 1) / TQ_PAGE_SIZE;
}

// Rolls the deals of one position (oldest first) into one item per fully closed leg.
// A netting reversal (DEAL_ENTRY_INOUT) closes the old leg and opens the next one under the same position id.
// A leg whose opening deal is missing, or that is still open, yields no item.
int TqBuildItems(const string pid, const string symbol, const int priceDigits, const int moneyDigits, const double contractSize,
                 const TqDeal &deals[], const int n, TqItem &items[])
{
   int added = 0, legNo = 0;
   TqLeg leg;
   leg.Reset();
   for(int i = 0; i < n; i++)
   {
      if(deals[i].type != DEAL_TYPE_BUY && deals[i].type != DEAL_TYPE_SELL) continue;
      double vol = deals[i].volume;
      if(vol <= 0) continue;
      double inPart = 0, outPart = 0;
      switch(deals[i].entry)
      {
         case DEAL_ENTRY_IN:    inPart = vol; break;
         case DEAL_ENTRY_OUT:
         case DEAL_ENTRY_OUT_BY: outPart = vol; break;
         case DEAL_ENTRY_INOUT:
            outPart = leg.active ? MathMin(vol, leg.inVol - leg.outVol) : 0;
            inPart = vol - outPart;
            break;
         default: continue;
      }
      if(outPart > 0 && leg.active)
      {
         leg.outVol += outPart;
         leg.outSum += outPart * deals[i].price;
         leg.commission += deals[i].commission * outPart / vol;
         leg.fee += deals[i].fee * outPart / vol;
         leg.swap += deals[i].swap;
         leg.profit += deals[i].profit;
         leg.tClose = deals[i].time;
         if(deals[i].sl > 0) leg.sl = deals[i].sl;
         if(deals[i].tp > 0) leg.tp = deals[i].tp;
         if(leg.inVol - leg.outVol <= TQ_EPS)
         {
            TqItem it;
            it.ref = legNo <= 1 ? pid : pid + "-" + IntegerToString(legNo);
            it.symbol = symbol;
            it.buy = leg.buy;
            it.volume = leg.inVol;
            it.contractSize = contractSize;
            it.priceDigits = priceDigits;
            it.moneyDigits = moneyDigits;
            it.entry = NormalizeDouble(leg.inSum / leg.inVol, priceDigits);
            it.exit = NormalizeDouble(leg.outSum / leg.outVol, priceDigits);
            it.openTime = leg.tOpen;
            it.closeTime = leg.tClose;
            it.gross = NormalizeDouble(leg.profit, moneyDigits);
            it.commission = NormalizeDouble(leg.commission, moneyDigits);
            it.swap = NormalizeDouble(leg.swap, moneyDigits);
            it.fee = NormalizeDouble(leg.fee, moneyDigits);
            it.sl = leg.sl;
            it.tp = leg.tp;
            ArrayResize(items, ArraySize(items) + 1, 64);
            items[ArraySize(items) - 1] = it;
            added++;
            leg.Reset();
         }
      }
      if(inPart > 0)
      {
         if(!leg.active)
         {
            leg.Reset();
            leg.active = true;
            leg.buy = (deals[i].type == DEAL_TYPE_BUY);
            leg.tOpen = deals[i].time;
            legNo++;
         }
         leg.inVol += inPart;
         leg.inSum += inPart * deals[i].price;
         leg.commission += deals[i].commission * inPart / vol;
         leg.fee += deals[i].fee * inPart / vol;
         if(deals[i].sl > 0) leg.sl = deals[i].sl;
         if(deals[i].tp > 0) leg.tp = deals[i].tp;
      }
   }
   return added;
}

// Deals of one position in the current history selection, oldest first.
int TqReadDeals(const ulong pid, TqDeal &out[], string &symbol)
{
   ArrayResize(out, 0);
   symbol = "";
   int total = HistoryDealsTotal();
   for(int i = 0; i < total; i++)
   {
      ulong t = HistoryDealGetTicket(i);
      if(t == 0) continue;
      if((ulong)HistoryDealGetInteger(t, DEAL_POSITION_ID) != pid) continue;
      TqDeal d;
      d.ticket = t;
      d.time = (datetime)HistoryDealGetInteger(t, DEAL_TIME);
      d.type = (ENUM_DEAL_TYPE)HistoryDealGetInteger(t, DEAL_TYPE);
      d.entry = (ENUM_DEAL_ENTRY)HistoryDealGetInteger(t, DEAL_ENTRY);
      d.volume = HistoryDealGetDouble(t, DEAL_VOLUME);
      d.price = HistoryDealGetDouble(t, DEAL_PRICE);
      d.commission = HistoryDealGetDouble(t, DEAL_COMMISSION);
      d.swap = HistoryDealGetDouble(t, DEAL_SWAP);
      d.fee = HistoryDealGetDouble(t, DEAL_FEE);
      d.profit = HistoryDealGetDouble(t, DEAL_PROFIT);
      d.sl = HistoryDealGetDouble(t, DEAL_SL);
      d.tp = HistoryDealGetDouble(t, DEAL_TP);
      if(symbol == "") symbol = HistoryDealGetString(t, DEAL_SYMBOL);
      int k = ArraySize(out);
      ArrayResize(out, k + 1, 16);
      out[k] = d;
   }
   return ArraySize(out);
}

// Closed legs of every position that has a closing deal in [fromServer, toServer] and settled by cutoffServer.
// Each position is loaded whole with HistorySelectByPosition, so a position opened before the window is complete;
// when that call fails, the whole history is loaded once and filtered instead.
bool TqCollect(const datetime fromServer, const datetime toServer, const datetime cutoffServer, TqItem &out[], bool &usedFallback)
{
   ArrayResize(out, 0);
   usedFallback = false;
   if(!HistorySelect(fromServer, toServer)) return false;
   ulong ids[];
   CHashMap<ulong, bool> seen;
   int total = HistoryDealsTotal();
   for(int i = 0; i < total; i++)
   {
      ulong t = HistoryDealGetTicket(i);
      if(t == 0) continue;
      ENUM_DEAL_ENTRY e = (ENUM_DEAL_ENTRY)HistoryDealGetInteger(t, DEAL_ENTRY);
      ENUM_DEAL_TYPE ty = (ENUM_DEAL_TYPE)HistoryDealGetInteger(t, DEAL_TYPE);
      if(e != DEAL_ENTRY_OUT && e != DEAL_ENTRY_OUT_BY && e != DEAL_ENTRY_INOUT) continue;
      if(ty != DEAL_TYPE_BUY && ty != DEAL_TYPE_SELL) continue;
      ulong pid = (ulong)HistoryDealGetInteger(t, DEAL_POSITION_ID);
      if(pid == 0 || seen.ContainsKey(pid)) continue;
      seen.Add(pid, true);
      int k = ArraySize(ids);
      ArrayResize(ids, k + 1, 64);
      ids[k] = pid;
   }
   int moneyDigits = (int)AccountInfoInteger(ACCOUNT_CURRENCY_DIGITS);
   if(moneyDigits <= 0) moneyDigits = 2;
   bool full = false;
   TqDeal deals[];
   for(int pass = 0; pass < 2; pass++)
   {
      if(pass == 1)
      {
         if(!usedFallback) break;
         if(!HistorySelect(0, toServer)) return false;
         ArrayResize(out, 0);
         full = true;
      }
      for(int j = 0; j < ArraySize(ids); j++)
      {
         if(!full && !HistorySelectByPosition(ids[j])) { usedFallback = true; break; }
         string symbol;
         int nd = TqReadDeals(ids[j], deals, symbol);
         if(nd == 0) { if(!full) { usedFallback = true; break; } continue; }
         long dg = 0;
         int pd = SymbolInfoInteger(symbol, SYMBOL_DIGITS, dg) ? (int)dg : 8;
         double cs = SymbolInfoDouble(symbol, SYMBOL_TRADE_CONTRACT_SIZE);
         TqItem legs[];
         TqBuildItems(IntegerToString((long)ids[j]), symbol, pd, moneyDigits, cs, deals, nd, legs);
         for(int q = 0; q < ArraySize(legs); q++)
         {
            if(!TqSettled(legs[q], cutoffServer)) continue;
            int k = ArraySize(out);
            ArrayResize(out, k + 1, 64);
            out[k] = legs[q];
         }
      }
      if(!usedFallback) break;
   }
   return true;
}

string TqOrigin()
{
   int p = StringFind(g_base, "://");
   int e = StringFind(g_base, "/", p < 0 ? 0 : p + 3);
   return e < 0 ? g_base : StringSubstr(g_base, 0, e);
}

// Returns the HTTP status, or -1 when WebRequest itself failed (reason in g_lastErr).
int TqPost(const string path, const string body, string &resp, string &respHeaders)
{
   char data[], result[];
   int n = StringToCharArray(body, data, 0, WHOLE_ARRAY, CP_UTF8);
   if(n > 0) ArrayResize(data, n - 1);
   string headers = "Content-Type: application/json\r\nAuthorization: Bearer " + g_key + "\r\n";
   ResetLastError();
   int code = WebRequest("POST", g_base + path, headers, TQ_HTTP_TIMEOUT_MS, data, result, respHeaders);
   if(code == -1) { g_lastErr = GetLastError(); resp = ""; return -1; }
   resp = CharArrayToString(result, 0, WHOLE_ARRAY, CP_UTF8);
   return code;
}

int TqRetryAfter(const string headers)
{
   string h = headers;
   StringToLower(h);
   int p = StringFind(h, "retry-after:");
   if(p < 0) return 60;
   int s = (int)StringToInteger(StringSubstr(h, p + 12, 10));
   return s < 1 ? 60 : (s > 3600 ? 3600 : s);
}

// true for 2xx. Otherwise sets the status text for the chart and returns false; the next tick retries.
bool TqHttpOk(const int code, const string resp, const string headers)
{
   if(code >= 200 && code < 300) return true;
   if(code == -1)
   {
      if(g_lastErr == 4014 || g_lastErr == 4060)
      {
         g_status = "WebRequest blocked";
         g_hint = "Tools > Options > Expert Advisors > tick 'Allow WebRequest for listed URL' and add " + TqOrigin() + " (error " + IntegerToString(g_lastErr) + ")";
      }
      else
      {
         g_status = "Cannot reach TradeQut";
         g_hint = "Network error " + IntegerToString(g_lastErr) + "; retrying in a minute";
      }
      return false;
   }
   string ec = TqJsonStr(resp, "errorCode");
   if(code == 401)      { g_status = "API key rejected"; g_hint = "Paste a key from Settings > Connections"; }
   else if(code == 402) { g_status = "Sync paused"; g_hint = "TradeQut Pro needed"; }
   else if(code == 409)
   {
      if(ec == "CONNECTION_PENDING")           { g_status = "Waiting to be connected"; g_hint = "Open TradeQut > Settings > Connections to connect this account"; }
      else if(ec == "CONNECTION_IGNORED")      { g_status = "Ignored"; g_hint = "This account is ignored in TradeQut > Settings > Connections"; }
      else if(ec == "CONNECTION_DISCONNECTED") { g_status = "Disconnected"; g_hint = "This account is disconnected in TradeQut > Settings > Connections"; }
      else                                     { g_status = "Rejected (409)"; g_hint = TqJsonStr(resp, "message"); }
   }
   else if(code == 429)
   {
      int s = TqRetryAfter(headers);
      g_pauseUntil = TimeLocal() + s;
      g_status = "Rate limited";
      g_hint = "Waiting " + IntegerToString(s) + " s";
   }
   else if(code >= 500) { g_status = "TradeQut is unavailable"; g_hint = "HTTP " + IntegerToString(code) + "; retrying in a minute"; }
   else                 { g_status = "Request rejected (HTTP " + IntegerToString(code) + ")"; g_hint = TqJsonStr(resp, "message"); }
   return false;
}

void TqShow()
{
   string s = "TradeQut Sync " + TQ_VERSION + "\n" + "Status: " + g_status + "\n";
   if(g_hint != "") s += g_hint + "\n";
   if(g_accountName != "") s += "TradeQut account: " + g_accountName + "\n";
   if(g_lastSync > 0) s += "Last sync: " + TimeToString(g_lastSync, TIME_DATE | TIME_SECONDS) + " (PC time)\n";
   s += StringFormat("Sent %d | created %d | duplicate %d | held %d | rejected %d", g_sent, g_created, g_duplicate, g_held, g_rejected);
   Comment(s);
}

string TqLockName()
{
   return "TQ_SYNC_" + IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN));
}

// One instance per broker account: a temporary global variable holds the owner's token.
bool TqLock()
{
   string name = TqLockName();
   if(GlobalVariableCheck(name)) return GlobalVariableGet(name) == g_token;
   if(!GlobalVariableTemp(name)) return false;
   GlobalVariableSet(name, g_token);
   return true;
}

void TqUnlock()
{
   string name = TqLockName();
   if(GlobalVariableCheck(name) && GlobalVariableGet(name) == g_token) GlobalVariableDel(name);
}

string TqHeartbeatJson()
{
   return "{\"platform\":\"mt5\",\"addonVersion\":\"" + TQ_VERSION + "\",\"brokerServer\":\"" +
          TqJsonEsc(StringSubstr(AccountInfoString(ACCOUNT_SERVER), 0, 100)) + "\",\"brokerAccount\":\"" +
          IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)) + "\",\"brokerName\":\"" +
          TqJsonEsc(AccountInfoString(ACCOUNT_COMPANY)) + "\",\"accountCurrency\":\"" +
          TqJsonEsc(AccountInfoString(ACCOUNT_CURRENCY)) + "\",\"serverUtcOffsetMin\":" +
          IntegerToString(g_offsetSec / 60) + "}";
}

void TqUpdateOffset()
{
   int raw = (int)(TimeTradeServer() - TimeGMT());
   g_offsetSec = (int)MathRound(raw / 900.0) * 900;
}

// Marks answered refs as done and counts the outcomes.
void TqApplyResults(const string resp, const int count)
{
   string objs[];
   int n = TqJsonObjects(resp, "results", objs);
   g_sent += count;
   for(int i = 0; i < n; i++)
   {
      string st = TqJsonStr(objs[i], "status");
      string ref = TqJsonStr(objs[i], "ref");
      if(st == "created")                { g_created++; g_acked.Add(ref, true); }
      else if(st == "duplicate")         { g_duplicate++; g_acked.Add(ref, true); }
      else if(st == "deleted_earlier")   { g_duplicate++; g_acked.Add(ref, true); }
      else if(st == "held")              { g_held++; g_acked.Add(ref, true); }
      else if(st == "rejected")          { g_rejected++; g_hint = "Rejected " + ref + ": " + TqJsonStr(objs[i], "error"); }
   }
}

bool TqPostPage(const TqItem &items[], const int start, const int count, const bool complete)
{
   string resp, rh;
   string body = TqTradesBody(AccountInfoString(ACCOUNT_SERVER), IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)),
                              complete, items, start, count, g_offsetSec);
   int code = TqPost("/v1/ingest/trades", body, resp, rh);
   if(!TqHttpOk(code, resp, rh)) return false;
   TqApplyResults(resp, count);
   return true;
}

void TqSync(const string backfillFromIso)
{
   datetime now = TimeTradeServer();
   datetime from = TqWindowFrom(backfillFromIso, now, g_offsetSec);
   TqItem all[];
   bool fallback;
   if(!TqCollect(from, now + 3600, now - TQ_SETTLE_SEC, all, fallback))
   {
      g_status = "Cannot read account history";
      g_hint = "HistorySelect failed (error " + IntegerToString(GetLastError()) + ")";
      return;
   }
   // A window of more than TQ_MAX_PAGES pages takes several ticks: refs answered earlier in this sweep are skipped
   // until the sweep ends, then the next tick sends the whole window again.
   TqItem todo[];
   for(int i = 0; i < ArraySize(all); i++)
   {
      bool done;
      if(g_acked.TryGetValue(all[i].ref, done)) continue;
      int k = ArraySize(todo);
      ArrayResize(todo, k + 1, 64);
      todo[k] = all[i];
   }
   bool backfill = (backfillFromIso != "");
   int n = ArraySize(todo);
   g_status = "Syncing";
   g_hint = "";
   if(n == 0)
   {
      // An empty backfill window still has to clear backfillFrom: CONTRACT sec 4 allows items:[] with backfillComplete.
      if(!backfill || TqPostPage(todo, 0, 0, true)) g_lastSync = TimeLocal();
      return;
   }
   int pos = 0;
   for(int page = 0; page < TQ_MAX_PAGES && pos < n; page++)
   {
      int cnt = MathMin(TQ_PAGE_SIZE, n - pos);
      if(!TqPostPage(todo, pos, cnt, backfill && pos + cnt >= n)) return;
      pos += cnt;
      g_lastSync = TimeLocal();
   }
   if(pos >= n) g_acked.Clear();
}

void TqTick()
{
   if(TimeLocal() < g_pauseUntil) { TqShow(); return; }
   if(!TqLock())
   {
      g_status = "Not syncing";
      g_hint = "Another TradeQutSync is already running on this account";
      TqShow();
      return;
   }
   TqUpdateOffset();
   string resp, rh;
   int code = TqPost("/v1/ingest/heartbeat", TqHeartbeatJson(), resp, rh);
   if(TqHttpOk(code, resp, rh))
   {
      string cs = TqJsonStr(resp, "connectionStatus");
      g_accountName = TqJsonStr(resp, "accountName");
      if(cs == "bound") TqSync(TqJsonStr(resp, "backfillFrom"));
      else if(cs == "pending")       { g_status = "Waiting to be connected"; g_hint = "Open TradeQut > Settings > Connections to connect this account"; }
      else if(cs == "ignored")       { g_status = "Ignored"; g_hint = "This account is ignored in TradeQut > Settings > Connections"; }
      else if(cs == "disconnected")  { g_status = "Disconnected"; g_hint = "This account is disconnected in TradeQut > Settings > Connections"; }
      else if(cs == "plan_required") { g_status = "Sync paused"; g_hint = "TradeQut Pro needed"; }
      else                           { g_status = "Unexpected reply"; g_hint = StringSubstr(resp, 0, 120); }
   }
   TqShow();
   PrintFormat("TradeQutSync: %s%s | sent %d created %d duplicate %d held %d rejected %d", g_status, g_hint != "" ? " - " + g_hint : "", g_sent, g_created, g_duplicate, g_held, g_rejected);
}

void TqSampleDeal(TqDeal &d, const datetime time, const ENUM_DEAL_TYPE type, const ENUM_DEAL_ENTRY entry, const double volume,
                  const double price, const double commission, const double swap, const double profit, const double sl, const double tp)
{
   d.ticket = 0; d.time = time; d.type = type; d.entry = entry; d.volume = volume; d.price = price;
   d.commission = commission; d.swap = swap; d.fee = 0; d.profit = profit; d.sl = sl; d.tp = tp;
}

// Prints and returns lines for fixed deals and fixed window/paging inputs; tests/selftest.expected.txt holds the expected text.
string TqSelfTestText()
{
   const int off = 7200;   // server UTC+2
   string out = "";
   TqItem items[];
   TqDeal d[6];

   // A: plain hedging position, one in, one out
   TqSampleDeal(d[0], D'2026.12.01 11:00:00', DEAL_TYPE_BUY,  DEAL_ENTRY_IN,  0.10, 1.08120, -0.35, 0,     0,  1.0800, 1.0900);
   TqSampleDeal(d[1], D'2026.12.01 13:30:00', DEAL_TYPE_SELL, DEAL_ENTRY_OUT, 0.10, 1.08500, -0.35, -0.12, 38, 1.0800, 1.0900);
   TqBuildItems("123456", "EURUSD", 5, 2, 100000, d, 2, items);

   // B: scale-in then two partial closes, volume-weighted prices
   TqSampleDeal(d[0], D'2026.12.02 08:00:00', DEAL_TYPE_SELL, DEAL_ENTRY_IN,  0.20, 2000.10, -1.40, 0,     0,     0, 0);
   TqSampleDeal(d[1], D'2026.12.02 08:10:00', DEAL_TYPE_SELL, DEAL_ENTRY_IN,  0.10, 2003.40, -0.70, 0,     0,     0, 0);
   TqSampleDeal(d[2], D'2026.12.02 09:00:00', DEAL_TYPE_BUY,  DEAL_ENTRY_OUT, 0.10, 1995.00, -0.70, -0.30, 520.0, 0, 0);
   TqSampleDeal(d[3], D'2026.12.02 09:30:00', DEAL_TYPE_BUY,  DEAL_ENTRY_OUT, 0.20, 1990.50, -1.40, -0.60, 1920.0, 0, 0);
   TqBuildItems("234567", "XAUUSD", 2, 2, 100, d, 4, items);

   // C: netting reversal: buy 0.20, sell 0.50 (closes 0.20, opens 0.30 short), buy 0.30 closes the short
   TqSampleDeal(d[0], D'2026.12.03 07:00:00', DEAL_TYPE_BUY,  DEAL_ENTRY_IN,    0.20, 1.08000, -0.14, 0,    0,   0, 0);
   TqSampleDeal(d[1], D'2026.12.03 09:00:00', DEAL_TYPE_SELL, DEAL_ENTRY_INOUT, 0.50, 1.08500, -0.35, -0.20, 100, 0, 0);
   TqSampleDeal(d[2], D'2026.12.03 12:00:00', DEAL_TYPE_BUY,  DEAL_ENTRY_OUT,   0.30, 1.08200, -0.21, -0.10, 90,  0, 0);
   TqBuildItems("345678", "EURUSD", 5, 2, 100000, d, 3, items);

   // D: still open, E: closing deal whose opening deal is missing; neither gives an item
   TqSampleDeal(d[0], D'2026.12.04 07:00:00', DEAL_TYPE_BUY,  DEAL_ENTRY_IN, 0.10, 1.09000, -0.35, 0, 0, 0, 0);
   TqBuildItems("456789", "EURUSD", 5, 2, 100000, d, 1, items);
   TqSampleDeal(d[0], D'2026.12.04 08:00:00', DEAL_TYPE_SELL, DEAL_ENTRY_OUT, 0.10, 1.09100, -0.35, 0, 10, 0, 0);
   TqBuildItems("567890", "EURUSD", 5, 2, 100000, d, 1, items);

   out += "ITEMS " + IntegerToString(ArraySize(items)) + "\n";
   for(int i = 0; i < ArraySize(items); i++) out += TqItemJson(items[i], off) + "\n";

   // window: no backfill, backfill from the epoch, backfill from a date
   datetime now = D'2026.12.06 10:00:00';
   out += "WINDOW none " + TimeToString(TqWindowFrom("", now, off), TIME_DATE | TIME_SECONDS) + "\n";
   out += "WINDOW epoch " + TimeToString(TqWindowFrom("1970-01-01T00:00:00Z", now, off), TIME_DATE | TIME_SECONDS) + "\n";
   out += "WINDOW date " + TimeToString(TqWindowFrom("2026-11-01T00:00:00Z", now, off), TIME_DATE | TIME_SECONDS) + "\n";
   out += "WINDOW bad " + TimeToString(TqWindowFrom("not-a-date", now, off), TIME_DATE | TIME_SECONDS) + "\n";

   // settle cutoff: closes at 13:30 and 13:31 against a 13:30:30 cutoff
   TqItem a = items[0], b = items[0];
   a.closeTime = D'2026.12.06 13:30:00';
   b.closeTime = D'2026.12.06 13:31:00';
   out += StringFormat("SETTLED %s %s\n", TqSettled(a, D'2026.12.06 13:30:30') ? "true" : "false", TqSettled(b, D'2026.12.06 13:30:30') ? "true" : "false");

   // paging and the request envelope
   out += StringFormat("PAGES 0=%d 1=%d 100=%d 101=%d 250=%d\n", TqPageCount(0), TqPageCount(1), TqPageCount(100), TqPageCount(101), TqPageCount(250));
   out += "BODY " + TqTradesBody("Demo-Server", "5012345", true, items, 0, 1, off) + "\n";

   // response parsing
   string resp = "{\"success\":true,\"message\":\"ok\",\"data\":{\"results\":[{\"ref\":\"123456\",\"status\":\"created\",\"tradeId\":\"t1\"},{\"ref\":\"234567\",\"status\":\"rejected\",\"error\":\"bad \\\"symbol\\\"\"}],\"connectionStatus\":\"bound\"}}";
   string objs[];
   int nObjs = TqJsonObjects(resp, "results", objs);
   out += StringFormat("RESULTS %d connectionStatus=%s status1=%s error1=%s\n", nObjs, TqJsonStr(resp, "connectionStatus"), TqJsonStr(objs[0], "status"), TqJsonStr(objs[1], "error"));
   out += "NULLFIELD [" + TqJsonStr("{\"accountName\":null,\"backfillFrom\":\"2026-12-01T00:00:00Z\"}", "accountName") + "] " + TqJsonStr("{\"accountName\":null,\"backfillFrom\":\"2026-12-01T00:00:00Z\"}", "backfillFrom") + "\n";
   return out;
}

void TqRunSelfTest()
{
   string text = TqSelfTestText();
   Print(text);
   int h = FileOpen("TradeQutSync.selftest.txt", FILE_WRITE | FILE_BIN | FILE_ANSI);
   if(h != INVALID_HANDLE)
   {
      FileWriteString(h, text);
      FileClose(h);
      Print("TQ_SELFTEST written to MQL5\\Files\\TradeQutSync.selftest.txt");
   }
   else Print("TQ_SELFTEST could not write the output file, error ", GetLastError());
}

#ifndef TQ_NO_HOST

int OnInit()
{
   if(SelfTest)
   {
      TqRunSelfTest();
      ExpertRemove();
      return INIT_SUCCEEDED;
   }
   g_key = ApiKey;
   StringTrimLeft(g_key);
   StringTrimRight(g_key);
   g_base = BaseUrl;
   StringTrimLeft(g_base);
   StringTrimRight(g_base);
   while(StringLen(g_base) > 0 && StringGetCharacter(g_base, StringLen(g_base) - 1) == '/')
      g_base = StringSubstr(g_base, 0, StringLen(g_base) - 1);
   if(StringFind(g_key, "tq_live_") != 0)
   {
      g_status = "API key missing";
      g_hint = "Paste a key from TradeQut Settings > Connections into the ApiKey input";
      TqShow();
      return INIT_PARAMETERS_INCORRECT;
   }
   MathSrand((int)(GetTickCount64() & 0x7fffffff));
   g_token = (double)(GetTickCount64() % 1000000000) + MathRand() / 32768.0;
   EventSetTimer(1);
   TqShow();
   return INIT_SUCCEEDED;
}

void OnTimer()
{
   if(SelfTest) return;
   EventSetTimer(60);
   TqTick();
}

void OnDeinit(const int reason)
{
   EventKillTimer();
   if(!SelfTest) TqUnlock();
   Comment("");
}

void OnTick() {}

#endif
