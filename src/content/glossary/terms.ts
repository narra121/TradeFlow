export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  formula?: string;
  example?: string;
  relatedTerms: string[];
  relatedArticles: string[];
  /** The term's own page (definition, formula and calculator), when it has one. */
  page?: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'breakout',
    term: 'Breakout',
    definition:
      'A breakout is a move in price beyond a support or resistance level, usually on higher volume or momentum than before. Traders use breakouts as entry triggers, on the view that the move will continue. In a false breakout the price passes the level briefly and then reverses. To filter these out, some traders wait for a candle to close beyond the level or for a rise in volume before they enter.',
    example:
      'A stock consolidates between $48 and $50 for two weeks. When it closes above $50.20 on double the average volume, a breakout trader enters long with a stop just below $50.',
    relatedTerms: ['support-and-resistance', 'pullback', 'volatility', 'day-trading'],
    relatedArticles: [],
  },
  {
    id: 'call-unwinding',
    term: 'Call Unwinding',
    definition:
      'Call unwinding is a fall in open interest in call options, at one strike or across the option chain, as existing call positions are closed. Whether it is commonly read as bullish or bearish depends on who closed, call writers buying back or call buyers selling, which open interest alone does not show.',
    relatedTerms: ['open-interest', 'put-unwinding', 'short-covering', 'long-unwinding'],
    relatedArticles: ['long-buildup-short-covering-long-unwinding'],
  },
  {
    id: 'day-trading',
    term: 'Day Trading',
    definition:
      'Day trading is a style in which every position is opened and closed within the same trading session, so nothing is held overnight. Day traders work from intraday price moves, usually on short time-frame charts (1-minute to 15-minute). Because they trade often and for small moves, commissions and spread take a larger share of each result than they do on longer holds, and a few rushed decisions can undo a day.',
    example:
      'A day trader buys 500 shares of AAPL at $175.20 at 10:15 AM after a momentum signal, sells at $176.10 by 11:00 AM, and is flat before the lunch hour.',
    relatedTerms: ['scalping', 'swing-trading', 'leverage', 'slippage'],
    relatedArticles: ['day-trading-journal'],
  },
  {
    id: 'drawdown',
    term: 'Drawdown',
    definition:
      'Drawdown measures the decline from a peak in account equity to a later low, as a percentage of the peak or as a currency amount. It shows how far the account is below its highest point. The deeper the fall, the larger the gain needed to recover: after a 50% drawdown the account has to gain 100% to get back to its peak.',
    formula: 'Drawdown = (Peak Equity − Trough Equity) / Peak Equity × 100%',
    example:
      'Your account peaks at $12,000 then drops to $10,200. The drawdown is ($12,000 − $10,200) / $12,000 = 15%.',
    relatedTerms: ['maximum-drawdown', 'equity-curve', 'pnl'],
    relatedArticles: ['track-reduce-drawdown', 'trading-metrics-that-matter'],
  },
  {
    id: 'equity-curve',
    term: 'Equity Curve',
    definition:
      'An equity curve is a chart of a trading account\'s balance over time, usually with one point per closed trade or per day. It shows when the account grew, when it was in drawdown and how long each drawdown lasted. A curve that rises steadily means the results were consistent. Long flat stretches and sharp falls mark the periods to open in the journal and read trade by trade.',
    example:
      'After six months of trading, your equity curve shows a steady climb from $5,000 to $7,200 with two visible drawdown dips of roughly 8% each, both followed by a new high.',
    relatedTerms: ['drawdown', 'maximum-drawdown', 'pnl', 'sharpe-ratio'],
    relatedArticles: ['trading-metrics-that-matter'],
  },
  {
    id: 'expectancy',
    term: 'Expectancy',
    definition:
      'Expectancy is the average profit or loss per trade over a set of closed trades, in money or in R (multiples of the amount risked). It combines win rate and the average sizes of wins and losses into one number: positive means the average trade in that sample made money, negative that it lost. It describes past trades, not the next ones.',
    formula: 'Expectancy = (Win Rate × Avg Win) − (Loss Rate × Avg Loss)',
    example:
      'With a 45% win rate, $300 average win, and $180 average loss, expectancy = (0.45 × $300) − (0.55 × $180) = $135 − $99 = $36 per trade.',
    relatedTerms: ['win-rate', 'risk-reward-ratio', 'profit-factor', 'r-multiple'],
    relatedArticles: ['trading-metrics-that-matter', 'win-rate-vs-profit-factor'],
    page: '/glossary/expectancy',
  },
  {
    id: 'funded-account',
    term: 'Funded Account',
    definition:
      'A funded account is a trading account that a proprietary trading firm gives to a trader who has passed its evaluation. The trader trades the firm\'s capital and keeps an agreed share of the profits, typically 70 to 90%. The account is larger than most traders could fund themselves, and it comes with drawdown limits and trading rules. Breaking one usually ends the account, so read the firm\'s own rules page before anything else.',
    example:
      'After passing a two-phase evaluation with a $100,000 simulated account, a trader receives a funded account with the same balance and an 80/20 profit split.',
    relatedTerms: ['prop-trading', 'drawdown', 'maximum-drawdown', 'trading-plan'],
    relatedArticles: ['prop-trading-challenges'],
  },
  {
    id: 'leverage',
    term: 'Leverage',
    definition:
      'Leverage is the use of borrowed capital to hold a position larger than the trader\'s own funds would allow. It is written as a ratio such as 10:1, meaning $1 of equity controls $10 of position value. Leverage multiplies losses by the same factor as profits. How much is at risk on a trade is set by the position size and the stop-loss, whatever leverage the broker offers.',
    formula: 'Leverage Ratio = Total Position Value / Account Equity',
    example:
      'With $5,000 in your account and 20:1 leverage, you can control a $100,000 position. A 1% move against you wipes out 20% of your equity.',
    relatedTerms: ['margin', 'position-sizing', 'drawdown'],
    relatedArticles: ['risk-reward-ratio-guide'],
  },
  {
    id: 'liquidity',
    term: 'Liquidity',
    definition:
      'Liquidity is how easily an asset can be bought or sold at the current market price without moving that price. Liquid markets, such as major forex pairs and large-cap stocks, have tight bid-ask spreads and deep order books, so large orders fill with little slippage. In an illiquid market the spread is wider and an order of the same size moves the price further, which raises the cost of getting in and out.',
    example:
      'EUR/USD is among the most heavily traded currency pairs in the world. A small-cap penny stock with $50,000 daily volume is comparatively illiquid.',
    relatedTerms: ['slippage', 'spread', 'volatility'],
    relatedArticles: [],
  },
  {
    id: 'long-build-up',
    term: 'Long Build-Up',
    definition:
      'A long build-up is a futures or options price rising while open interest rises over the same period, as new positions are opened. It is commonly read as fresh buying, and so as bullish, though open interest does not show who opened the positions.',
    relatedTerms: ['open-interest', 'short-build-up', 'long-unwinding', 'short-covering'],
    relatedArticles: ['long-buildup-short-covering-long-unwinding'],
  },
  {
    id: 'long-unwinding',
    term: 'Long Unwinding',
    definition:
      'Long unwinding is a futures or options price falling while open interest falls over the same period, as existing positions are closed. It is commonly read as holders of long positions selling to exit, and so as bearish.',
    relatedTerms: ['open-interest', 'long-build-up', 'short-covering', 'call-unwinding'],
    relatedArticles: ['long-buildup-short-covering-long-unwinding'],
  },
  {
    id: 'lot-size',
    term: 'Lot Size',
    definition:
      'Lot size is the standard quantity of an asset in one trading contract. In forex a standard lot is 100,000 units of the base currency, a mini lot is 10,000 units, and a micro lot is 1,000 units. Lot size sets the money value of each pip, so it is the number a trader changes to fit a trade to the amount they are willing to lose. In Indian F&O the exchange sets the lot size of each contract.',
    example:
      'Trading 1 standard lot of EUR/USD means each pip movement equals approximately $10. With a micro lot, each pip is worth approximately $0.10.',
    relatedTerms: ['pip', 'position-sizing', 'leverage', 'margin'],
    relatedArticles: ['forex-trading-journal'],
  },
  {
    id: 'margin',
    term: 'Margin',
    definition:
      'Margin is the collateral a trader deposits with the broker to open and keep a leveraged position. It is a part of the account\'s equity set aside while the position is open and released when the position closes, so it is not a fee. If losses take the equity below the maintenance margin, the broker issues a margin call: the trader must add funds, or the broker closes positions.',
    formula: 'Required Margin = Position Size / Leverage Ratio',
    example:
      'To open a $50,000 forex position with 50:1 leverage, you need $1,000 in margin. If the trade moves against you and your equity drops below the maintenance margin, you receive a margin call.',
    relatedTerms: ['leverage', 'position-sizing', 'lot-size'],
    relatedArticles: ['forex-trading-journal'],
  },
  {
    id: 'maximum-drawdown',
    term: 'Maximum Drawdown',
    definition:
      'Maximum drawdown (Max DD) is the largest peak-to-trough decline in account equity over a specific period, the worst fall the account has been through. It is usually quoted as a percentage of the peak; some tools divide by the starting balance instead, so check which one a quoted figure uses.',
    formula: 'Max Drawdown = max(Peak[i] − Trough[i]) / Peak[i] × 100% for all i',
    example:
      'Over a year of trading, your account hit a high of $25,000 and dropped to $19,500 at its lowest point before recovering. Your maximum drawdown is ($25,000 − $19,500) / $25,000 = 22%.',
    relatedTerms: ['drawdown', 'equity-curve', 'funded-account', 'prop-trading'],
    relatedArticles: ['track-reduce-drawdown', 'prop-trading-challenges'],
    page: '/glossary/maximum-drawdown',
  },
  {
    id: 'open-interest',
    term: 'Open Interest',
    definition:
      'Open interest is the number of futures or options contracts that are still open: entered into and not yet closed by an offsetting trade or settled. Unlike volume, which counts contracts traded, it falls when positions are closed, so its change over a period shows whether positions were added or closed.',
    relatedTerms: ['long-build-up', 'short-build-up', 'long-unwinding', 'short-covering'],
    relatedArticles: ['long-buildup-short-covering-long-unwinding'],
  },
  {
    id: 'pip',
    term: 'Pip',
    definition:
      'A pip (percentage in point) is the standard unit of price change in a forex quote: the fourth decimal place for most currency pairs (0.0001) and the second decimal place for JPY pairs (0.01). Traders state stops, targets and results in pips, and turn them into money through the pip value of the position. Many brokers also quote a fractional pip (a pipette), one decimal place further.',
    formula: 'Pip Value = (Pip Size / Exchange Rate) × Lot Size',
    example:
      'If EUR/USD moves from 1.1050 to 1.1073, the move is 23 pips. On a standard lot, each pip is worth about $10, so the gain is approximately $230.',
    relatedTerms: ['lot-size', 'spread', 'leverage'],
    relatedArticles: ['forex-trading-journal'],
  },
  {
    id: 'pnl',
    term: 'P&L (Profit and Loss)',
    definition:
      'P&L (profit and loss) is the result in money of a trade, a series of trades, or an account over a period. Realized P&L comes from closed positions, and unrealized P&L is what open positions would make or lose at current market prices. Net P&L is the figure after commissions and other charges. A trading journal breaks P&L down by day, week, instrument or strategy to show where the money was made and lost.',
    formula: 'P&L = (Exit Price − Entry Price) × Position Size − Commissions − Fees',
    example:
      'You buy 200 shares at $45.00 and sell at $47.50 with $10 total commission. P&L = ($47.50 − $45.00) × 200 − $10 = $490.',
    relatedTerms: ['equity-curve', 'drawdown', 'win-rate', 'profit-factor'],
    relatedArticles: ['trading-metrics-that-matter'],
  },
  {
    id: 'position-sizing',
    term: 'Position Sizing',
    definition:
      'Position sizing is deciding how many units of an asset to buy or sell on a trade, from the account size, the amount you are willing to lose and the distance to the stop-loss. It sets how much money is at risk on each trade, whatever the setup. Common methods are fixed-percentage risk (often 1 to 2% of the account per trade), fixed-dollar risk, and the Kelly criterion.',
    formula: 'Position Size = (Account Equity × Risk %) / (Entry Price − Stop Loss Price)',
    example:
      'With a $20,000 account risking 1% per trade ($200) and a stop-loss 50 cents below entry, your position size is $200 / $0.50 = 400 shares.',
    relatedTerms: ['stop-loss', 'risk-reward-ratio', 'leverage', 'lot-size'],
    relatedArticles: ['risk-reward-ratio-guide', 'build-trading-plan'],
  },
  {
    id: 'profit-factor',
    term: 'Profit Factor',
    definition:
      'Profit factor is the ratio of total gross profit to total gross loss over a set of closed trades. Above 1.0 the trades made money overall and below 1.0 they lost. Unlike win rate, it accounts for the size of wins and losses, but it says nothing about how far the account fell along the way, and with no losing trades it is not defined.',
    formula: 'Profit Factor = Gross Profits / Gross Losses',
    example:
      'Over 100 trades, your winners totaled $8,500 and your losers totaled $5,200. Profit factor = $8,500 / $5,200 = 1.63.',
    relatedTerms: ['win-rate', 'expectancy', 'pnl', 'risk-reward-ratio'],
    relatedArticles: ['win-rate-vs-profit-factor', 'trading-metrics-that-matter'],
    page: '/glossary/profit-factor',
  },
  {
    id: 'prop-trading',
    term: 'Prop Trading',
    definition:
      'Proprietary (prop) trading is trading with a firm\'s capital instead of your own. Online prop firms usually ask a trader to pass a paid evaluation first, which means reaching a profit target without breaking the firm\'s loss limits. A trader who passes shares the profits with the firm, and the firm bears the losses on the account. The evaluation fee is the trader\'s own money, and each firm sets and changes its own rules.',
    example:
      'A trader pays a $500 evaluation fee, passes a $200,000 challenge by meeting the 10% profit target within 30 days without exceeding the 5% daily or 10% total drawdown limits, and receives a funded account.',
    relatedTerms: ['funded-account', 'maximum-drawdown', 'trading-plan', 'drawdown'],
    relatedArticles: ['prop-trading-challenges'],
  },
  {
    id: 'pullback',
    term: 'Pullback',
    definition:
      'A pullback is a temporary move against an existing trend. In an uptrend it is a brief decline before the price resumes rising, and in a downtrend a short rally before the price continues lower. Traders enter on pullbacks because the entry is closer to the level that would prove the trade wrong, so the stop-loss can be tighter and the risk-reward ratio better than when buying a breakout. The risk is that the pullback is the start of a reversal.',
    example:
      'A stock in a strong uptrend rises from $60 to $68, pulls back to $65 near its 20-day moving average, then resumes climbing. A pullback trader enters at $65 with a stop at $63.',
    relatedTerms: ['breakout', 'support-and-resistance', 'swing-trading'],
    relatedArticles: [],
  },
  {
    id: 'put-unwinding',
    term: 'Put Unwinding',
    definition:
      'Put unwinding is a fall in open interest in put options, at one strike or across the option chain, as existing put positions are closed. Whether it is commonly read as bearish or bullish depends on who closed, put writers buying back or put buyers selling, which open interest alone does not show.',
    relatedTerms: ['open-interest', 'call-unwinding', 'short-covering', 'long-unwinding'],
    relatedArticles: ['long-buildup-short-covering-long-unwinding'],
  },
  {
    id: 'r-multiple',
    term: 'R-Multiple',
    definition:
      'An R-multiple is a trade\'s result divided by the amount risked on it: the distance from entry to the initial stop, times the position size. A trade closed at its planned stop is −1R and one that made twice its risk is +2R, so trades of different sizes and markets can be compared.',
    formula: 'R-Multiple = (Exit Price − Entry Price) ÷ (Entry Price − Initial Stop)',
    example: 'You buy at 200 with a stop at 195 and sell at 212. R = (212 − 200) ÷ (200 − 195) = 12 ÷ 5 = +2.4R.',
    relatedTerms: ['risk-reward-ratio', 'expectancy', 'stop-loss', 'position-sizing'],
    relatedArticles: ['r-multiple-explained'],
    page: '/glossary/r-multiple',
  },
  {
    id: 'risk-reward-ratio',
    term: 'Risk-Reward Ratio',
    definition:
      'The risk-reward ratio (R:R) compares the possible loss on a trade with the possible gain, measured from the entry price to the stop-loss and to the take-profit. A ratio of 1:3 means you risk $1 to make $3 if the target is reached. It is set before entry, and it decides the win rate a strategy needs: when the rewards are larger than the risks, a strategy can win less than half the time and still make money.',
    formula: 'R:R = (Entry − Stop Loss) / (Take Profit − Entry)',
    example:
      'You enter a trade at $100 with a stop-loss at $98 and a take-profit at $106. Risk = $2, reward = $6, so R:R = 1:3.',
    relatedTerms: ['stop-loss', 'take-profit', 'expectancy', 'position-sizing'],
    relatedArticles: ['risk-reward-ratio-guide', 'trading-metrics-that-matter'],
  },
  {
    id: 'scalping',
    term: 'Scalping',
    definition:
      'Scalping is a very short-term trading style that aims at small price moves, with positions held for seconds to a few minutes. Scalpers take many trades in a session and depend on tight spreads, fast execution and little slippage, because costs are a large share of each small gain. The style needs a high win rate and strict exits, since one large loss can cancel many winning trades.',
    example:
      'A scalper enters ES futures on a 1-tick pullback in an uptrend, targets 4 ticks profit ($50), and places a 3-tick stop ($37.50). They take 40 to 60 such trades per session.',
    relatedTerms: ['day-trading', 'spread', 'slippage', 'liquidity'],
    relatedArticles: ['day-trading-journal'],
  },
  {
    id: 'sharpe-ratio',
    term: 'Sharpe Ratio',
    definition:
      'The Sharpe ratio is a strategy\'s return above the risk-free rate, divided by the volatility of its returns: the return earned per unit of risk taken. A higher ratio means more return for the same variation in results. A common rule of thumb for the annualized ratio reads values above 1.0 as acceptable, above 2.0 as very good, and above 3.0 as exceptional, but these are conventions and no standard sets them. The ratio lets strategies with different returns be compared on one scale.',
    formula: 'Sharpe Ratio = (Strategy Return − Risk-Free Rate) / Standard Deviation of Returns',
    example:
      'Your strategy returns 24% annually with a 12% standard deviation, and the risk-free rate is 4%. Sharpe ratio = (24% − 4%) / 12% = 1.67.',
    relatedTerms: ['volatility', 'equity-curve', 'expectancy', 'drawdown'],
    relatedArticles: ['trading-metrics-that-matter'],
  },
  {
    id: 'short-build-up',
    term: 'Short Build-Up',
    definition:
      'A short build-up is a futures or options price falling while open interest rises over the same period, as new positions are opened. It is commonly read as fresh short selling, and so as bearish, though open interest does not show who opened the positions.',
    relatedTerms: ['open-interest', 'long-build-up', 'short-covering', 'long-unwinding'],
    relatedArticles: ['long-buildup-short-covering-long-unwinding'],
  },
  {
    id: 'short-covering',
    term: 'Short Covering',
    definition:
      'Short covering is buying back to close a short position; as an open-interest pattern it is a price rising while open interest falls over the same period. That combination is commonly read as short sellers buying to exit, and so as bullish.',
    relatedTerms: ['open-interest', 'short-build-up', 'long-unwinding', 'call-unwinding'],
    relatedArticles: ['long-buildup-short-covering-long-unwinding'],
  },
  {
    id: 'slippage',
    term: 'Slippage',
    definition:
      'Slippage is the difference between the price you expected for a trade and the price at which it was filled. It is most common in fast markets, around major news releases and in markets with low liquidity. Slippage can be positive (filled at a better price) or negative (filled at a worse price). It is a cost of trading, and it is one reason live results fall short of a backtest that assumed every order filled at its price.',
    example:
      'You place a market buy order expecting a fill at $150.00, but the order executes at $150.12 due to a sudden price spike. That $0.12 difference is negative slippage.',
    relatedTerms: ['spread', 'liquidity', 'volatility'],
    relatedArticles: [],
  },
  {
    id: 'spread',
    term: 'Spread',
    definition:
      'The spread is the difference between the bid price (what buyers will pay) and the ask price (what sellers will accept) for an asset. You pay it on every trade, because you buy at the ask and sell at the bid, and it is the main source of revenue for market makers. Spreads are tighter in liquid instruments such as major forex pairs and large-cap stocks, and wider in exotic pairs and small-cap stocks.',
    formula: 'Spread = Ask Price − Bid Price',
    example:
      'EUR/USD is quoted at 1.1050/1.1052. The spread is 2 pips. On a standard lot, this costs approximately $20 as an implicit entry fee.',
    relatedTerms: ['pip', 'liquidity', 'slippage'],
    relatedArticles: ['forex-trading-journal'],
  },
  {
    id: 'stop-loss',
    term: 'Stop-Loss',
    definition:
      'A stop-loss is an order placed in advance that closes a position when the price reaches a set level, which limits the loss on the trade. It moves the decision about how much to lose to the time before entry, when it is easier to make. A stop can be placed at a fixed price, at a percentage from the entry, or at a technical level such as below support or a multiple of ATR away. In a gap or a fast market the fill can be worse than the stop price.',
    example:
      'You buy a stock at $50.00 and set a stop-loss at $48.50, limiting your risk to $1.50 per share (3%). If the stock drops to $48.50, the position is automatically closed.',
    relatedTerms: ['take-profit', 'risk-reward-ratio', 'position-sizing', 'slippage'],
    relatedArticles: ['risk-reward-ratio-guide', 'build-trading-plan'],
  },
  {
    id: 'support-and-resistance',
    term: 'Support and Resistance',
    definition:
      'Support is a price level where buying has stopped earlier declines, and resistance is a level where selling has stopped earlier advances. Traders use these levels to choose entry points, exit targets and stop-loss placements. When a support level breaks, it often acts as resistance afterwards, and a broken resistance level often acts as support. This is known as polarity.',
    example:
      'A stock repeatedly bounces off $42.00 (support) and reverses near $48.00 (resistance). A trader buys near $42.00 with a stop at $41.50 and targets $47.50.',
    relatedTerms: ['breakout', 'pullback', 'take-profit', 'stop-loss'],
    relatedArticles: [],
  },
  {
    id: 'swing-trading',
    term: 'Swing Trading',
    definition:
      'Swing trading is a medium-term style in which positions are held for several days to a few weeks, to capture one "swing", a single directional move within a trend. Swing traders usually work from daily and 4-hour charts and read them against the wider market. Positions stay open overnight, so they carry gap risk and, in leveraged products, financing costs. The style needs less screen time than day trading, which suits part-time traders.',
    example:
      'A swing trader identifies a stock that has pulled back to its 50-day moving average in an uptrend, enters long, and holds for 8 days until the stock reaches the prior high.',
    relatedTerms: ['day-trading', 'pullback', 'support-and-resistance', 'take-profit'],
    relatedArticles: [],
  },
  {
    id: 'take-profit',
    term: 'Take-Profit',
    definition:
      'A take-profit order closes a position automatically when the price reaches a set level in the trade\'s favor, which locks in the gain. Setting the target before entry takes the decision away from the moment when a winning trade tempts you to hold on for more. Take-profit levels are commonly placed at resistance or support zones, at round numbers, or at a distance calculated from the risk-reward ratio.',
    example:
      'You enter a long trade at $80.00 with a 1:2 risk-reward ratio, placing your stop-loss at $78.00 and your take-profit at $84.00. When the stock hits $84.00, the position closes automatically with a $4.00 per share gain.',
    relatedTerms: ['stop-loss', 'risk-reward-ratio', 'support-and-resistance'],
    relatedArticles: ['risk-reward-ratio-guide'],
  },
  {
    id: 'trading-plan',
    term: 'Trading Plan',
    definition:
      'A trading plan is a written document that sets out a trader\'s strategy, risk limits, entry and exit criteria, position sizing rules and performance goals. It is the rulebook each trade is checked against, written when no money is at risk. Without a plan every decision is made in the moment, and afterwards there is nothing to compare a trade with to tell a good decision from a lucky one.',
    example:
      'A trading plan might specify: trade only the first two hours of the session, risk no more than 1% per trade, take only pullback entries in trending markets, and stop trading for the day after three consecutive losses.',
    relatedTerms: ['trading-psychology', 'position-sizing', 'stop-loss', 'risk-reward-ratio'],
    relatedArticles: ['build-trading-plan', 'trading-psychology-managing-emotions'],
  },
  {
    id: 'trading-psychology',
    term: 'Trading Psychology',
    definition:
      'Trading psychology covers the emotional and mental factors that affect trading decisions, including fear, greed, overconfidence, revenge trading and loss aversion. A profitable strategy still loses money if the trader cannot follow it under pressure, for example by skipping trades after a loss or holding a losing position past its stop. Journaling the emotion at entry and trading by written rules are the usual ways to see these habits and limit them.',
    example:
      'After three losing trades, a trader feels the urge to double their position size to "make it back", which is the revenge-trading impulse. Their trading plan forbids this, so they take a 15-minute break instead.',
    relatedTerms: ['trading-plan', 'drawdown', 'win-rate'],
    relatedArticles: ['trading-psychology-managing-emotions', 'build-trading-plan'],
  },
  {
    id: 'volatility',
    term: 'Volatility',
    definition:
      'Volatility is how much and how quickly the price of an asset or market moves over a period. High volatility means large price swings, and low volatility means a calm, range-bound market. Traders measure it with standard deviation, ATR (Average True Range) or the VIX index, and use it to set stop distances and position sizes: the wider the swings, the wider the stop and the smaller the position for the same risk.',
    example:
      'A stock with 30% annualized volatility is expected to stay within roughly 30% of its current price over the next year about two times in three. A scalper might avoid this stock during low-volatility lunch hours and focus on the volatile market open.',
    relatedTerms: ['liquidity', 'slippage', 'sharpe-ratio', 'stop-loss'],
    relatedArticles: [],
  },
  {
    id: 'win-rate',
    term: 'Win Rate',
    definition:
      'Win rate is the percentage of trades that made a profit: the number of winning trades divided by the total number of trades. A high win rate does not make a strategy profitable on its own. A trader can win 80% of the time and still lose money if the average loss is much larger than the average win. Read win rate together with the risk-reward ratio and profit factor, and against the break-even win rate for your payoff.',
    formula: 'Win Rate = (Number of Winning Trades / Total Trades) × 100%',
    example:
      'Out of 50 trades in a month, 28 were profitable. Win rate = 28 / 50 × 100% = 56%.',
    relatedTerms: ['profit-factor', 'expectancy', 'risk-reward-ratio', 'pnl'],
    relatedArticles: ['win-rate-vs-profit-factor', 'trading-metrics-that-matter'],
    page: '/glossary/win-rate',
  },
];
