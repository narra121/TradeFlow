// TradeQut Sync for cTrader 1.0.0: read-only cBot that posts closed positions to TradeQut.
// Protocol: CONTRACT sections 3, 4 and 8 of the TradeQut Sync build (api.tradequt.com/v1/ingest).
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using cAlgo.API;

namespace TradeQut.Sync
{
    /// <summary>One closing deal as cTrader History reports it (a partly closed position has several).</summary>
    public sealed class DealRow
    {
        public long PositionId;
        public long ClosingDealId;
        public string Symbol = "";
        public bool IsBuy; // direction of the opening deal
        public double VolumeInUnits; // closed by this deal
        public double Lots; // closed by this deal; 0 when the platform gave none
        public double LotSize; // units per lot; 0 when the symbol is unknown
        public DateTime EntryTime;
        public double EntryPrice; // VWAP of the opening deals closed by this deal
        public DateTime ClosingTime;
        public double ClosingPrice;
        public double GrossProfit;
        public double Commissions; // cost < 0, as cTrader reports it
        public double Swap; // cost < 0
        public double NetProfit;
    }

    /// <summary>A position whose closing deals are all in History, ready to send as a ClosedItem.</summary>
    public sealed class ClosedPosition
    {
        public long PositionId;
        public string Symbol = "";
        public string Side = "BUY";
        public double Volume; // lots
        public double ContractSize; // units per lot
        public double EntryPrice;
        public double ExitPrice;
        public DateTime OpenTime;
        public DateTime CloseTime;
        public double GrossProfit;
        public double Commission;
        public double Swap;
        public double NetProfit;
    }

    public static class PositionGrouper
    {
        public const int MinClosedAgeSeconds = 60;
        public const int DefaultWindowDays = 7;

        // History carries no opened volume, so "closed volume equals opened volume" is decided by the
        // position no longer being open: a position id still in openPositionIds is skipped.
        public static List<ClosedPosition> Build(IEnumerable<DealRow> rows, ISet<long> openPositionIds)
        {
            var result = new List<ClosedPosition>();
            foreach (var group in rows.GroupBy(r => r.PositionId))
            {
                if (openPositionIds.Contains(group.Key)) continue;
                var deals = group.GroupBy(r => r.ClosingDealId).Select(g => g.First())
                    .OrderBy(r => r.ClosingTime).ThenBy(r => r.ClosingDealId).ToList();

                double units = deals.Sum(d => d.VolumeInUnits);
                if (units <= 0) continue;

                // A missing lots figure or lot size falls back to units with contract size 1, which keeps
                // volume x contractSize equal to the units traded.
                double lots = deals.Sum(d => d.Lots > 0 ? d.Lots : d.LotSize > 0 ? d.VolumeInUnits / d.LotSize : d.VolumeInUnits);
                double lotSize = deals.Select(d => d.LotSize).FirstOrDefault(s => s > 0);
                double contractSize = lotSize > 0 ? lotSize : lots > 0 ? units / lots : 1;

                var first = deals.OrderBy(d => d.EntryTime).First();
                result.Add(new ClosedPosition
                {
                    PositionId = group.Key,
                    Symbol = first.Symbol,
                    Side = first.IsBuy ? "BUY" : "SELL",
                    Volume = lots,
                    ContractSize = contractSize,
                    EntryPrice = deals.Sum(d => d.VolumeInUnits * d.EntryPrice) / units,
                    ExitPrice = deals.Sum(d => d.VolumeInUnits * d.ClosingPrice) / units,
                    OpenTime = deals.Min(d => d.EntryTime),
                    CloseTime = deals.Max(d => d.ClosingTime),
                    GrossProfit = deals.Sum(d => d.GrossProfit),
                    Commission = deals.Sum(d => d.Commissions),
                    Swap = deals.Sum(d => d.Swap),
                    NetProfit = deals.Sum(d => d.NetProfit),
                });
            }
            return Ordered(result);
        }

        public static List<ClosedPosition> Ordered(IEnumerable<ClosedPosition> positions) =>
            positions.OrderBy(p => p.CloseTime).ThenBy(p => p.PositionId).ToList();

        /// <summary>Positions closed in [fromUtc, nowUtc - 60 s], oldest first.</summary>
        public static List<ClosedPosition> InWindow(IEnumerable<ClosedPosition> positions, DateTime fromUtc, DateTime nowUtc)
        {
            var latest = nowUtc.AddSeconds(-MinClosedAgeSeconds);
            return Ordered(positions.Where(p => p.CloseTime >= fromUtc && p.CloseTime <= latest));
        }

        public static List<List<ClosedPosition>> Pages(IReadOnlyList<ClosedPosition> positions, int pageSize)
        {
            var pages = new List<List<ClosedPosition>>();
            for (int i = 0; i < positions.Count; i += pageSize)
                pages.Add(positions.Skip(i).Take(pageSize).ToList());
            return pages;
        }
    }

    public sealed class AccountInfo
    {
        public string BrokerServer = "";
        public string BrokerAccount = "";
        public string BrokerName = "";
        public string AccountCurrency = "";
        public int ServerUtcOffsetMin;
    }

    public static class Payloads
    {
        public const string Platform = "ctrader";
        public const string AddonVersion = "1.0.0";

        public static string Iso(DateTime t)
        {
            var utc = t.Kind == DateTimeKind.Local ? t.ToUniversalTime() : DateTime.SpecifyKind(t, DateTimeKind.Utc);
            return utc.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", CultureInfo.InvariantCulture);
        }

        static double Num(double v) => double.IsFinite(v) ? Math.Round(v, 8) : 0;

        static string Build(Action<Utf8JsonWriter> body)
        {
            using var ms = new MemoryStream();
            using (var w = new Utf8JsonWriter(ms))
            {
                w.WriteStartObject();
                body(w);
                w.WriteEndObject();
            }
            return Encoding.UTF8.GetString(ms.ToArray());
        }

        static string Clip(string s, int max) => string.IsNullOrEmpty(s) ? "" : s.Length <= max ? s : s.Substring(0, max);

        public static string Heartbeat(AccountInfo a) => Build(w =>
        {
            w.WriteString("platform", Platform);
            w.WriteString("addonVersion", AddonVersion);
            w.WriteString("brokerServer", Clip(a.BrokerServer, 100));
            w.WriteString("brokerAccount", Clip(a.BrokerAccount, 64));
            if (!string.IsNullOrEmpty(a.BrokerName)) w.WriteString("brokerName", Clip(a.BrokerName, 100));
            if (!string.IsNullOrEmpty(a.AccountCurrency)) w.WriteString("accountCurrency", Clip(a.AccountCurrency, 10));
            w.WriteNumber("serverUtcOffsetMin", a.ServerUtcOffsetMin);
        });

        public static string Trades(AccountInfo a, IEnumerable<ClosedPosition> items, bool backfillComplete) => Build(w =>
        {
            w.WriteString("platform", Platform);
            w.WriteString("brokerServer", Clip(a.BrokerServer, 100));
            w.WriteString("brokerAccount", Clip(a.BrokerAccount, 64));
            w.WriteBoolean("backfillComplete", backfillComplete);
            w.WriteStartArray("items");
            foreach (var p in items)
            {
                var id = p.PositionId.ToString(CultureInfo.InvariantCulture);
                w.WriteStartObject();
                w.WriteString("kind", "closed");
                w.WriteString("ref", id);
                w.WriteString("positionId", id);
                w.WriteString("symbol", p.Symbol);
                w.WriteString("side", p.Side);
                w.WriteNumber("volume", Num(p.Volume));
                w.WriteNumber("contractSize", Num(p.ContractSize));
                w.WriteNumber("entryPrice", Num(p.EntryPrice));
                w.WriteNumber("exitPrice", Num(p.ExitPrice));
                w.WriteString("openTime", Iso(p.OpenTime));
                w.WriteString("closeTime", Iso(p.CloseTime));
                w.WriteNumber("grossProfit", Num(p.GrossProfit));
                w.WriteNumber("commission", Num(p.Commission));
                w.WriteNumber("swap", Num(p.Swap));
                w.WriteNumber("fee", 0);
                w.WriteNull("stopLoss");
                w.WriteNull("takeProfit");
                w.WriteEndObject();
            }
            w.WriteEndArray();
        });
    }

    public sealed class ItemResult
    {
        public string Ref = "";
        public string Status = "";
        public string Error = "";
    }

    public sealed class Reply
    {
        public int Status; // 0 = no HTTP response
        public bool Ok;
        public string ErrorCode = "";
        public string Message = "";
        public int RetryAfterSec;
        public string ConnectionStatus = "";
        public string AccountName = "";
        public DateTime? BackfillFrom;
        public int MinIntervalSec;
        public List<ItemResult> Results = new List<ItemResult>();

        public static Reply Parse(int status, string body, string retryAfterHeader)
        {
            var r = new Reply { Status = status, Ok = status >= 200 && status < 300 };
            if (int.TryParse(retryAfterHeader, NumberStyles.Integer, CultureInfo.InvariantCulture, out var h)) r.RetryAfterSec = h;
            if (string.IsNullOrWhiteSpace(body)) return r;
            try
            {
                using var doc = JsonDocument.Parse(body);
                var root = doc.RootElement;
                if (root.ValueKind != JsonValueKind.Object) return r;
                r.Message = Str(root, "message");
                r.ErrorCode = Str(root, "errorCode");
                if (root.TryGetProperty("error", out var err) && err.ValueKind == JsonValueKind.Object)
                {
                    if (r.ErrorCode.Length == 0) r.ErrorCode = Str(err, "code");
                    if (err.TryGetProperty("retryAfter", out var ra) && ra.ValueKind == JsonValueKind.Number && ra.TryGetInt32(out var s)) r.RetryAfterSec = s;
                }
                if (root.TryGetProperty("data", out var data) && data.ValueKind == JsonValueKind.Object)
                {
                    r.ConnectionStatus = Str(data, "connectionStatus");
                    r.AccountName = Str(data, "accountName");
                    if (data.TryGetProperty("minIntervalSec", out var mi) && mi.ValueKind == JsonValueKind.Number && mi.TryGetInt32(out var m)) r.MinIntervalSec = m;
                    var bf = Str(data, "backfillFrom");
                    if (bf.Length > 0 && DateTime.TryParse(bf, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal, out var bfd)) r.BackfillFrom = bfd;
                    if (data.TryGetProperty("results", out var res) && res.ValueKind == JsonValueKind.Array)
                        foreach (var item in res.EnumerateArray())
                            r.Results.Add(new ItemResult { Ref = Str(item, "ref"), Status = Str(item, "status"), Error = Str(item, "error") });
                }
            }
            catch (JsonException) { }
            return r;
        }

        static string Str(JsonElement e, string name) =>
            e.ValueKind == JsonValueKind.Object && e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() ?? "" : "";
    }

    public sealed class TransportResult
    {
        public int Status; // 0 = network error
        public string Body = "";
        public string RetryAfter = "";
        public string Error = "";
    }

    public interface ITransport
    {
        TransportResult Post(string url, string json, string apiKey);
    }

    public enum SyncState { Starting, KeyMissing, KeyRejected, Offline, RateLimited, Pending, Ignored, Disconnected, PlanRequired, Syncing, Error }

    public sealed class SyncStatus
    {
        public SyncState State = SyncState.Starting;
        public string Message = "Starting";
        public string AccountName = "";
        public DateTime? LastSyncUtc;
        public int Sent, Created, Duplicates, Held, Rejected, Other;
        public string LastError = "";

        public string Text()
        {
            var sb = new StringBuilder("TradeQut Sync 1.0.0: ").Append(Message);
            if (AccountName.Length > 0) sb.Append("\nAccount: ").Append(AccountName);
            if (LastSyncUtc.HasValue) sb.Append("\nLast sync: ").Append(Payloads.Iso(LastSyncUtc.Value));
            sb.Append("\nSent ").Append(Sent).Append(", created ").Append(Created).Append(", duplicate ").Append(Duplicates);
            if (Held > 0 || Rejected > 0 || Other > 0) sb.Append(", held ").Append(Held).Append(", rejected ").Append(Rejected).Append(", open/orphan ").Append(Other);
            if (LastError.Length > 0) sb.Append("\nLast error: ").Append(LastError);
            return sb.ToString();
        }
    }

    /// <summary>One sync cycle per Tick: heartbeat, then closed positions in pages when the account is bound.</summary>
    public sealed class SyncEngine
    {
        public const int PageSize = 100;
        const int MaxPagesPerTick = 20; // 21 requests per tick stays under the 60 requests/min key limit

        readonly ITransport _transport;
        readonly string _base;
        readonly string _key;
        readonly AccountInfo _account;
        readonly Func<IReadOnlyList<DealRow>> _history;
        readonly Func<ISet<long>> _openPositionIds;
        readonly Func<DateTime> _utcNow;

        DateTime _nextAllowed = DateTime.MinValue;
        DateTime? _sweepBackfill;
        (DateTime Close, long Id)? _cursor; // last position sent in the sweep in progress

        public SyncStatus Status { get; } = new SyncStatus();

        public SyncEngine(ITransport transport, string baseUrl, string apiKey, AccountInfo account,
            Func<IReadOnlyList<DealRow>> history, Func<ISet<long>> openPositionIds, Func<DateTime> utcNow)
        {
            _transport = transport;
            _base = NormalizeBase(baseUrl);
            _key = (apiKey ?? "").Trim();
            _account = account;
            _history = history;
            _openPositionIds = openPositionIds;
            _utcNow = utcNow;
        }

        /// <summary>BaseUrl is the host (https://api.tradequt.com); a trailing slash or /v1 is tolerated.</summary>
        public static string NormalizeBase(string baseUrl)
        {
            var b = (baseUrl ?? "").Trim().TrimEnd('/');
            if (b.EndsWith("/v1", StringComparison.OrdinalIgnoreCase)) b = b.Substring(0, b.Length - 3);
            return b.TrimEnd('/');
        }

        public static bool KeyLooksValid(string key) => (key ?? "").Trim().StartsWith("tq_live_", StringComparison.Ordinal);

        void Set(SyncState state, string message) { Status.State = state; Status.Message = message; }

        public void Tick()
        {
            var now = _utcNow();
            if (!KeyLooksValid(_key)) { Set(SyncState.KeyMissing, "API key missing: paste a key from Settings → Connections (starts with tq_live_)"); return; }
            if (now < _nextAllowed) return;

            var hb = Post("/v1/ingest/heartbeat", Payloads.Heartbeat(_account), now);
            if (!hb.Ok) return;
            if (hb.MinIntervalSec > 60) _nextAllowed = now.AddSeconds(hb.MinIntervalSec);
            if (hb.AccountName.Length > 0) Status.AccountName = hb.AccountName;

            switch (hb.ConnectionStatus)
            {
                case "bound": SyncPositions(hb, now); break;
                case "pending": Set(SyncState.Pending, "Open TradeQut → Settings → Connections to connect this account"); break;
                case "ignored": Set(SyncState.Ignored, "This account is ignored in TradeQut; nothing is sent"); break;
                case "disconnected": Set(SyncState.Disconnected, "This account is disconnected in TradeQut; nothing is sent"); break;
                case "plan_required": Set(SyncState.PlanRequired, "Sync paused: TradeQut Pro needed"); break;
                default: Set(SyncState.Error, "Unexpected heartbeat answer '" + hb.ConnectionStatus + "'"); break;
            }
        }

        /// <summary>Sends one request; on failure sets the status (and the pause on 429) and returns Ok = false.</summary>
        Reply Post(string path, string json, DateTime now)
        {
            var t = _transport.Post(_base + path, json, _key);
            var r = Reply.Parse(t.Status, t.Body, t.RetryAfter);
            if (r.Ok) return r;

            if (t.Status == 0) Set(SyncState.Offline, "Cannot reach TradeQut (" + t.Error + "); retrying next minute");
            else if (t.Status == 401) Set(SyncState.KeyRejected, "API key rejected; paste a key from Settings → Connections");
            else if (t.Status == 429)
            {
                var wait = Math.Max(1, r.RetryAfterSec > 0 ? r.RetryAfterSec : 60);
                _nextAllowed = now.AddSeconds(wait);
                Set(SyncState.RateLimited, "Rate limited; waiting " + wait + " s");
            }
            else if (t.Status >= 500) Set(SyncState.Offline, "TradeQut answered " + t.Status + "; retrying next minute");
            else if (t.Status == 402 || r.ErrorCode == "PLAN_REQUIRED") Set(SyncState.PlanRequired, "Sync paused: TradeQut Pro needed");
            else if (r.ErrorCode == "CONNECTION_PENDING") Set(SyncState.Pending, "Open TradeQut → Settings → Connections to connect this account");
            else if (r.ErrorCode == "CONNECTION_IGNORED") Set(SyncState.Ignored, "This account is ignored in TradeQut; nothing is sent");
            else if (r.ErrorCode == "CONNECTION_DISCONNECTED") Set(SyncState.Disconnected, "This account is disconnected in TradeQut; nothing is sent");
            else
            {
                Status.LastError = t.Status + " " + r.ErrorCode + " " + r.Message;
                Set(SyncState.Error, "TradeQut refused the request (" + t.Status + " " + r.ErrorCode + ")");
            }
            return r;
        }

        void SyncPositions(Reply hb, DateTime now)
        {
            bool backfill = hb.BackfillFrom.HasValue;
            if (_sweepBackfill != hb.BackfillFrom) { _sweepBackfill = hb.BackfillFrom; _cursor = null; }

            var all = PositionGrouper.Build(_history(), _openPositionIds());
            var from = hb.BackfillFrom ?? now.AddDays(-PositionGrouper.DefaultWindowDays);
            var todo = PositionGrouper.InWindow(all, from, now);
            if (_cursor.HasValue)
            {
                var c = _cursor.Value;
                todo = todo.Where(p => p.CloseTime > c.Close || (p.CloseTime == c.Close && p.PositionId > c.Id)).ToList();
            }

            var pages = PositionGrouper.Pages(todo, PageSize);
            if (backfill && pages.Count == 0) pages.Add(new List<ClosedPosition>()); // an empty page with backfillComplete clears backfillFrom
            int sent = 0;
            foreach (var page in pages)
            {
                if (sent == MaxPagesPerTick) break;
                bool last = ReferenceEquals(page, pages[pages.Count - 1]);
                var reply = Post("/v1/ingest/trades", Payloads.Trades(_account, page, backfill && last), now);
                if (!reply.Ok) return;
                sent++;
                Count(page.Count, reply);
                if (page.Count > 0) _cursor = (page[page.Count - 1].CloseTime, page[page.Count - 1].PositionId);
            }

            if (sent == pages.Count) _cursor = null; // sweep done: the next tick starts again from the window start
            Status.LastSyncUtc = now;
            Set(SyncState.Syncing, pages.Count == 0 ? "Connected; no closed positions to send"
                : sent < pages.Count ? "Connected; sending history in pages" : "Connected; up to date");
        }

        void Count(int items, Reply reply)
        {
            Status.Sent += items;
            foreach (var r in reply.Results)
            {
                switch (r.Status)
                {
                    case "created": Status.Created++; break;
                    case "duplicate":
                    case "deleted_earlier": Status.Duplicates++; break;
                    case "held": Status.Held++; break;
                    case "rejected": Status.Rejected++; Status.LastError = r.Ref + ": " + r.Error; break;
                    default: Status.Other++; break;
                }
            }
        }
    }
}

namespace cAlgo.Robots
{
    using TradeQut.Sync;

    [Robot(TimeZone = TimeZones.UTC, AccessRights = AccessRights.None)]
    public class TradeQutSync : Robot
    {
        [Parameter("API key", DefaultValue = "", IsValueVisibleInTitle = false)]
        public string ApiKey { get; set; }

        [Parameter("Base URL", DefaultValue = "https://api.tradequt.com")]
        public string BaseUrl { get; set; }

        const int LockStaleSeconds = 150;
        const string StatusObjectName = "TradeQutSyncStatus";

        SyncEngine _engine;
        string _lockKey;
        string _lastPrinted = "";
        readonly Dictionary<string, double> _lotSizes = new Dictionary<string, double>();

        protected override void OnStart()
        {
            var live = Account.IsLive ? "Live" : "Demo";
            var brokerName = string.IsNullOrWhiteSpace(Account.BrokerName) ? "cTrader" : Account.BrokerName.Trim();
            var account = new AccountInfo
            {
                BrokerServer = brokerName + " " + live,
                BrokerAccount = Account.Number.ToString(System.Globalization.CultureInfo.InvariantCulture),
                BrokerName = brokerName,
                AccountCurrency = Account.Asset != null ? Account.Asset.Name : "",
                ServerUtcOffsetMin = 0,
            };

            _lockKey = "tqsync.lock." + account.BrokerServer + "." + account.BrokerAccount;
            if (!TakeLock())
            {
                Show("Another TradeQut Sync is already running for this account; this one stopped");
                Stop();
                return;
            }

            _engine = new SyncEngine(new CAlgoTransport(this), BaseUrl, ApiKey, account, ReadHistory, ReadOpenPositionIds, () => Server.TimeInUtc);
            Timer.Start(60);
            RunTick();
        }

        protected override void OnTimer() => RunTick();

        protected override void OnStop()
        {
            try
            {
                LocalStorage.Reload(LocalStorageScope.Device);
                var stamp = LocalStorage.GetString(_lockKey ?? "", LocalStorageScope.Device);
                if (stamp != null && stamp.StartsWith(InstanceId + "|", StringComparison.Ordinal))
                {
                    LocalStorage.Remove(_lockKey, LocalStorageScope.Device);
                    LocalStorage.Flush(LocalStorageScope.Device);
                }
            }
            catch (Exception) { }
        }

        void RunTick()
        {
            try
            {
                if (!RefreshLock()) { Show("Another TradeQut Sync took over this account; this one stopped"); Stop(); return; }
                _engine.Tick();
                Show(_engine.Status.Text());
            }
            catch (Exception ex)
            {
                Show("TradeQut Sync error: " + ex.Message);
            }
        }

        void Show(string text)
        {
            Chart.DrawStaticText(StatusObjectName, text, VerticalAlignment.Top, HorizontalAlignment.Left, Color.White);
            var first = text.Split('\n')[0];
            if (first != _lastPrinted) { _lastPrinted = first; Print(first); }
        }

        // One running instance per broker account: a stamp in device-wide LocalStorage that the owner renews each tick.
        bool TakeLock()
        {
            try
            {
                LocalStorage.Reload(LocalStorageScope.Device);
                var stamp = LocalStorage.GetString(_lockKey, LocalStorageScope.Device);
                if (!string.IsNullOrEmpty(stamp))
                {
                    var parts = stamp.Split('|');
                    if (parts.Length == 2 && parts[0] != InstanceId && long.TryParse(parts[1], out var ticks)
                        && (DateTime.UtcNow - new DateTime(ticks, DateTimeKind.Utc)).TotalSeconds < LockStaleSeconds)
                        return false;
                }
                WriteLock();
            }
            catch (Exception) { }
            return true;
        }

        bool RefreshLock()
        {
            try
            {
                LocalStorage.Reload(LocalStorageScope.Device);
                var stamp = LocalStorage.GetString(_lockKey, LocalStorageScope.Device);
                if (!string.IsNullOrEmpty(stamp) && !stamp.StartsWith(InstanceId + "|", StringComparison.Ordinal)
                    && long.TryParse(stamp.Split('|').Last(), out var ticks)
                    && (DateTime.UtcNow - new DateTime(ticks, DateTimeKind.Utc)).TotalSeconds < LockStaleSeconds)
                    return false;
                WriteLock();
            }
            catch (Exception) { }
            return true;
        }

        void WriteLock()
        {
            LocalStorage.SetString(_lockKey, InstanceId + "|" + DateTime.UtcNow.Ticks, LocalStorageScope.Device);
            LocalStorage.Flush(LocalStorageScope.Device);
        }

        IReadOnlyList<DealRow> ReadHistory()
        {
            var rows = new List<DealRow>();
            foreach (var h in History)
            {
                rows.Add(new DealRow
                {
                    PositionId = h.PositionId,
                    ClosingDealId = h.ClosingDealId,
                    Symbol = h.SymbolName,
                    IsBuy = h.TradeType == TradeType.Buy,
                    VolumeInUnits = h.VolumeInUnits,
                    Lots = h.Quantity,
                    LotSize = LotSizeOf(h),
                    EntryTime = h.EntryTime,
                    EntryPrice = h.EntryPrice,
                    ClosingTime = h.ClosingTime,
                    ClosingPrice = h.ClosingPrice,
                    GrossProfit = h.GrossProfit,
                    Commissions = h.Commissions,
                    Swap = h.Swap,
                    NetProfit = h.NetProfit,
                });
            }
            return rows;
        }

        double LotSizeOf(HistoricalTrade h)
        {
            if (_lotSizes.TryGetValue(h.SymbolName, out var cached)) return cached;
            double size = 0;
            try { size = h.Symbol != null ? h.Symbol.LotSize : 0; } catch (Exception) { }
            _lotSizes[h.SymbolName] = size;
            return size;
        }

        ISet<long> ReadOpenPositionIds()
        {
            var ids = new HashSet<long>();
            foreach (var p in Positions) ids.Add(p.Id);
            return ids;
        }

        sealed class CAlgoTransport : ITransport
        {
            readonly TradeQutSync _bot;
            public CAlgoTransport(TradeQutSync bot) { _bot = bot; }

            public TransportResult Post(string url, string json, string apiKey)
            {
                try
                {
                    var request = new HttpRequest(new Uri(url)) { Method = HttpMethod.Post, Body = json, Timeout = TimeSpan.FromSeconds(30) };
                    request.Headers.Update("Authorization", "Bearer " + apiKey);
                    request.Headers.Update("Content-Type", "application/json");
                    var response = _bot.Http.Send(request);
                    return new TransportResult
                    {
                        Status = response.StatusCode,
                        Body = response.Body ?? "",
                        RetryAfter = response.Headers != null ? response.Headers.GetValue("Retry-After") : "",
                        Error = response.Exception != null ? response.Exception.Message : "",
                    };
                }
                catch (Exception ex)
                {
                    return new TransportResult { Status = 0, Error = ex.Message };
                }
            }
        }
    }
}
