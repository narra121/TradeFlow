import { Link } from 'react-router-dom';

export default function DayTradingJournal() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Time-of-day analysis</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A day trader's results are rarely spread evenly across the session. In US stocks, the opening 30 minutes
        typically offer the highest volatility and widest range, which favors momentum and breakout strategies. The
        midday lull between 11:30 AM and 1:30 PM (US Eastern) sees reduced volume and choppy, range-bound action that
        traps traders who expect continuation moves. Forex has the same kind of pattern by{' '}
        <Link to="/resources/forex-market-hours" className="text-primary underline underline-offset-4 hover:text-primary/80">trading session</Link>.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Your journal should record the exact entry time for every trade. After accumulating 50 or more trades, group
        your performance by hour of the day. You may find, for example, that 70% or more of your profits come from the
        first and last hours of the session, while the middle of the day is a net loser. If your own numbers show
        that, stop trading during the hours that lose, and check in the following weeks whether the result held. Use
        the{' '}
        <Link to="/blog/trading-analytics-find-edge" className="text-primary underline underline-offset-4 hover:text-primary/80">hourly analytics breakdown</Link>{' '}
        to see the hours side by side.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Overtrading detection</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Overtrading takes two forms: taking too many trades in a single session, and trading when there are no valid
        setups. Both come from the difficulty of sitting still and waiting. You have set the time aside for trading,
        so doing nothing feels like wasting it, even on a day when waiting is the right decision.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A journal shows overtrading with two columns. Track your trade count per day alongside your daily{' '}
        <Link to="/glossary#pnl" className="text-primary underline underline-offset-4 hover:text-primary/80">P&L</Link>. If you consistently
        see that days with 5 or more trades have lower average P&L than days with 2 to 3 trades, you have measured
        the problem. The fix is a hard daily trade limit as part of your{' '}
        <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">trading rules</Link>.
        Start restrictive (3 trades per day) and only loosen the limit if your data shows that the later trades are
        as good as your first few.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Scalping-specific metrics</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Scalping changes what the journal has to hold. Positions are held for seconds to minutes, targets are a few
        ticks or pips, and commission takes a large share of gross profit. A scalper needs four measures that slower
        traders can leave out.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Average hold time:</strong> Scalps should last seconds to a few minutes.
          If your average hold time creeps above 10 minutes, check whether you are holding losers longer than winners.
          That is how a scalp turns into a longer trade you never planned.
        </li>
        <li>
          <strong className="text-foreground">Ticks per trade:</strong> Track the ticks or pips captured per trade,
          independent of position size. This tells you whether your entries and exits are good, separately from your
          sizing decisions.
        </li>
        <li>
          <strong className="text-foreground">Commission as percentage of gross:</strong> If commissions consume more
          than 30% of your gross profits, your scalping edge is too thin. Increase your average target, reduce your
          trade count, or get a lower commission rate from your broker. In Indian F&O the statutory charges count
          as well (see{' '}
          <Link to="/blog/fo-trading-charges-india" className="text-primary underline underline-offset-4 hover:text-primary/80">F&O charges in India</Link>).
        </li>
        <li>
          <strong className="text-foreground">Slippage tracking:</strong> Record the difference between your intended
          entry price and actual fill. Half a tick of adverse slippage per trade is a large share of a target that is
          only a few ticks wide.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Daily P&L limits</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Set a daily loss limit, and decide in advance what you do after a good day. The loss limit is fixed: when you
        reach it, you stop trading for the day. A common guideline is to set the daily loss limit at 2 to 3 times your
        average winning trade, or 1 to 2% of your account, small enough that hitting it several days in a row does not
        end the account. In the journal, record each day you hit it and whether you stopped.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A daily profit target is less clear-cut. Some traders stop once they hit their target to protect gains. Others
        continue trading but tighten their risk. Your journal data can tell you which approach works better for you.
        Look at days where you exceeded your target. Did the extra trades add to the profit, or did they give back
        gains? If trading beyond the target consistently produces worse results, make the target a hard stop. For
        traders pursuing{' '}
        <Link to="/blog/prop-trading-challenges" className="text-primary underline underline-offset-4 hover:text-primary/80">prop firm challenges</Link>,
        the daily loss limit matters even more, since exceeding the firm's daily{' '}
        <Link to="/glossary#drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">drawdown</Link> limit
        usually ends the challenge.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Pre-market and post-market routines</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A routine before the session and another after it take under an hour together. The first sets the plan for
        the day and the second makes the record.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A pre-market routine should take 15 to 30 minutes: review overnight price action and gap levels, check the
        economic calendar, mark support and resistance levels, and decide what you will and will not trade in the
        first 30 minutes.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        After the close, spend 15 minutes on the journal: go through every trade, note your emotional state, tag any
        rule you broke, and write one sentence about what you did well and one about what to improve. These entries
        are what the weekly review works from.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The day trader's review cycle</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The three reviews answer different questions. The daily one catches execution slips, the weekly one shows
        patterns, and the monthly one measures progress against your{' '}
        <Link to="/blog/build-trading-plan" className="text-primary underline underline-offset-4 hover:text-primary/80">trading plan</Link> goals.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The daily review (5 to 10 minutes) focuses on execution: did you follow your rules and how was your
        emotional state. The{' '}
        <Link to="/blog/how-to-review-trades" className="text-primary underline underline-offset-4 hover:text-primary/80">weekly review</Link>{' '}
        (30 minutes on the weekend) examines the week as a whole: win rate by day, average{' '}
        <Link to="/glossary#risk-reward-ratio" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-to-reward ratio</Link>,
        trade count trends, and P&L curve. The monthly review (1 hour at month end) evaluates whether your strategy
        is still working, whether your rules need adjustment, and whether you are progressing toward your goals.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        TradeQut imports your broker or MetaTrader file, so your review time is spent reading the numbers instead of
        entering them into a spreadsheet. Keep the cycle simple enough to do every week: a short review you follow is
        worth more than a thorough one you abandon after two weeks.
      </p>
    </>
  );
}
