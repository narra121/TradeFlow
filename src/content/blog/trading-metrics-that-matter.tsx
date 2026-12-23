import { Link } from 'react-router-dom';

export default function TradingMetricsThatMatter() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Beyond win rate: the full picture</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A <Link to="/glossary/win-rate" className="text-primary underline underline-offset-4 hover:text-primary/80">win rate</Link> of
        70% is a losing record if your average loss is three times your average win: seven wins of one
        unit against three losses of three units leaves you two units down. The metrics below fill in
        what win rate leaves out. They show how much a trade is worth on average, how gains compare
        with losses, how rough the path between them is, and at what times you trade well. Each one
        comes with its formula and a worked example on made-up numbers, so you can calculate it from
        your own journal data.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Expectancy</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Expectancy is the amount you make or lose per trade on average. It combines how often you win
        with how much you win and lose.
      </p>
      <div className="bg-card rounded-lg border border-border/50 p-4 mb-6">
        <p className="text-foreground font-mono text-center">
          Expectancy = (Win% × Avg Win) − (Loss% × Avg Loss)
        </p>
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Suppose your win rate is 55%, your average win is $200, and your average loss is $150. Your
        expectancy is: (0.55 × $200) − (0.45 × $150) = $110 − $67.50 = $42.50 per trade. Over 200
        trades per month, that averages out to $8,500, although any single month will land above or
        below it. A negative expectancy means the strategy loses money over time, whatever a recent
        winning run suggests. A small positive one, even $5 per trade, adds up over hundreds of trades,
        provided it is still positive after fees. The{' '}
        <Link to="/blog/trading-expectancy-formula" className="text-primary underline underline-offset-4 hover:text-primary/80">expectancy formula</Link>{' '}
        article works the same sum in units of risk.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Profit factor</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <Link to="/glossary/profit-factor" className="text-primary underline underline-offset-4 hover:text-primary/80">Profit factor</Link> is
        the ratio of gross profit to gross loss. A profit factor of 1.5 means you make $1.50 for every
        $1.00 you lose. Above 1.0 the strategy is profitable and below 1.0 it is not. At 2.0 the winners
        bring in twice what the losers cost, which leaves more room for fees and a bad month than a
        figure just above break-even does. For how profit factor and win rate relate, including
        cases where a high win rate loses money, read our article on{' '}
        <Link to="/blog/win-rate-vs-profit-factor" className="text-primary underline underline-offset-4 hover:text-primary/80">win rate versus
        profit factor</Link>.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Profit factor needs no percentages. Add up the profits of your winning trades, add up the
        losses of your losing trades (as a positive number), and divide the first by the second. If
        you made $15,000 in winning trades and lost $9,000 in losing trades, your profit factor is
        1.67. Track this number monthly to see whether your edge is getting stronger or weaker.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Average R-multiple</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        An R-multiple states a trade's result as a multiple of the amount you risked on it (R). If you
        risked $100 and made $250, the R-multiple is +2.5R. If you lost your full $100 risk, it is -1R.
        If you exited early with a $60 loss, it is -0.6R.
      </p>
      <div className="bg-card rounded-lg border border-border/50 p-4 mb-6">
        <p className="text-foreground font-mono text-center">
          R-Multiple = Trade P&L / Initial Risk (dollar amount at stop-loss)
        </p>
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The average R-multiple is expectancy with position size taken out. A trader averaging +1.5R on a
        $10,000 account is trading as well as one averaging the same on a $500,000 account. R also
        corrects the habit of rating a $5,000 win above a $200 win. The $200 win might have been +3R
        while the $5,000 win was only +0.8R. See{' '}
        <Link to="/blog/r-multiple-explained" className="text-primary underline underline-offset-4 hover:text-primary/80">R multiple explained</Link>{' '}
        for the calculation from entry, stop and exit prices.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Sharpe ratio for traders</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The Sharpe ratio measures return per unit of volatility: how much you make for the swings you sit through.
      </p>
      <div className="bg-card rounded-lg border border-border/50 p-4 mb-6">
        <p className="text-foreground font-mono text-center">
          Sharpe Ratio = Average Return per Trade / Standard Deviation of Returns
        </p>
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The usual rules of thumb are that a ratio above 1.0 is solid, above 2.0 is very good, and below
        0.5 is noisy even when the average is positive. Those readings belong to the annualized ratio
        that funds publish, worked out from daily or monthly returns. The per-trade figure from the
        formula above comes out much smaller, so compare it with your own earlier months and leave the
        benchmarks aside. The ratio penalizes large equity swings. Two strategies that both return 30%
        annually are not equal if one has an annualized Sharpe of 1.8 and the other 0.6: the second
        gets there through much deeper{' '}
        <Link to="/blog/track-reduce-drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">drawdowns</Link>.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Consecutive wins and losses</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Your longest run of losses (and of wins) shows the worst stretch you have to trade through.
        Even a profitable strategy with a 60% win rate can produce 8 to 10 consecutive losses somewhere
        in a sample of a few thousand trades, because each trade is independent of the one before.
        Knowing how long your strategy's losing runs usually are lets you size positions to survive
        them, and stops a normal run from looking like a broken strategy.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If your maximum consecutive loss count is 7 and you risk 2% per trade, expect a 14%{' '}
        <Link to="/glossary#drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">drawdown</Link> at some point.
        If you could not keep trading the plan through that, reduce your risk per trade. Track the
        longest winning run as well, as a check on overconfidence. A streak of 12 wins does not change
        the odds on the next trade, so keep your position size where the plan puts it.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Time-based metrics</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Results usually differ by time of day, day of week, and market session, and you only see it
        once you break your trades down by time. These are the windows to check in your own data:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Session overlaps:</strong> Forex liquidity is highest
          during the{' '}
          <Link to="/resources/forex-market-hours/london-new-york-overlap" className="text-primary underline underline-offset-4 hover:text-primary/80">London-New York overlap</Link>,
          so compare your results in those hours with the rest of the day.
        </li>
        <li>
          <strong className="text-foreground">First 30 minutes:</strong> Volatility is high after the
          open and produces both very good and very bad trades. Check whether your win rate in this
          window is lower than later in the session.
        </li>
        <li>
          <strong className="text-foreground">Midday lull (11:30 AM to 1:30 PM):</strong> Volume in
          stock markets often thins out and setups fail more often. Trades forced in this window can
          show negative expectancy.
        </li>
        <li>
          <strong className="text-foreground">Day of week:</strong> Mondays and Fridays can behave
          differently from midweek. A Monday gap or Friday profit-taking may not suit your strategy.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Choosing metrics for your style</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Which metrics deserve the most attention depends on how you trade:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Scalpers (high-frequency, small moves):</strong> Win rate and
          average R-multiple come first. Your average win is small, often smaller than your average
          loss, so the break-even win rate is high: with wins half the size of losses you need more
          than two winners in three. Watch the time-based metrics closely, because scalping results
          fall off quickly outside the most liquid hours.
        </li>
        <li>
          <strong className="text-foreground">Day traders (intraday, moderate holds):</strong> Expectancy and
          profit factor tell you whether your edge is real. Track daily drawdown as well, because a
          day trader's loss limit is usually set per day.
        </li>
        <li>
          <strong className="text-foreground">Swing traders (multi-day to multi-week):</strong> Profit factor
          and maximum drawdown matter most. Expect a lower win rate and larger R-multiples. The Sharpe
          ratio helps you judge whether the returns are worth the overnight and weekend risk.
        </li>
        <li>
          <strong className="text-foreground">Position traders (weeks to months):</strong> Maximum drawdown
          and Sharpe ratio come first. With few trades, each one moves your metrics a long way, and
          each loss ties up capital for days or weeks. Know your longest losing run before you decide
          how much to risk per trade.
        </li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Whatever your style, start with expectancy and profit factor, because they answer the first
        question: does the strategy make money? Then add the metrics for your style, and review your{' '}
        <Link to="/blog/risk-reward-ratio-guide" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-reward
        ratios</Link> to check that the way you manage trades, where the stop and the target sit and
        whether you hold to them, matches the edge the numbers show.
      </p>
    </>
  );
}
