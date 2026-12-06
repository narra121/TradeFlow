# TradeQut Sync downloads

These files are served at `https://tradequt.com/downloads/sync/<file>` and linked from the setup guides at `/sync`. Version 1.0.0.

| File | Platform | Guide |
|---|---|---|
| `TradeQutSync-MT5.ex5` | MetaTrader 5, compiled Expert Advisor | `/sync/mt5` |
| `TradeQutSync-MT5.mq5` | MetaTrader 5, source | `/sync/mt5` |
| `TradeQutSync-MT4.ex4` | MetaTrader 4, compiled Expert Advisor | `/sync/mt4` |
| `TradeQutSync-MT4.mq4` | MetaTrader 4, source | `/sync/mt4` |
| `TradeQutSync-cTrader.algo` | cTrader cBot | `/sync/ctrader` |
| `TradeQutSync-cTrader.cs` | cTrader cBot, source | `/sync/ctrader` |
| `TradeQutSync-Quantower.zip` | Quantower package with its own install README | `/sync/quantower` |
| `TradeQutSync-NinjaTrader8.zip` | NinjaTrader 8 NinjaScript archive | `/sync/ninjatrader` |

Each add-on only reads closed trades and sends them to TradeQut with an API key from Settings → Connections. None of them places or changes an order.

The guides link these names whether or not a file is here yet; a missing file is a dead download link until it is added. At the last check every name above was present except `TradeQutSync-MT5.ex5` and `TradeQutSync-MT5.mq5`.
