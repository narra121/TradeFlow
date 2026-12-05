import { Link } from 'react-router-dom';

export default function TradingAnalyticsFindEdge() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">What is a trading edge?</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A trading edge is a statistical advantage that, over a large number of trades, produces a positive expected
        value (see{' '}
        <Link to="/glossary/expectancy" className="text-primary underline underline-offset-4 hover:text-primary/80">expectancy</Link>).
        You can lose often and still have one, because the edge comes from the combination of win rate and{' '}
        <Link to="/glossary#risk-reward-ratio" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-to-reward ratio</Link>.
        A trader with a 45% win rate and a 1:2.5 risk-to-reward ratio makes money over a long run of trades. A
        trader with a 70% win rate who averages a 1:0.5 risk-to-reward is only just above break-even, which is two
        wins in three at that ratio, and costs can take the rest.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A feeling that a setup works, or a good run over the last ten trades, does not show an edge. You need
        data: at least 100 trades taken with consistent parameters, every one recorded, and then broken down in
        several ways. Analytics is that breaking down. The sections below take the breakdowns one at a time, and
        each needs enough trades behind it before you act on what it shows.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Equity curve analysis</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Your equity curve plots your cumulative{' '}
        <Link to="/glossary#pnl" className="text-primary underline underline-offset-4 hover:text-primary/80">P&L</Link> over time, so it
        shows how you got to your result as well as what the result is. A curve that climbs steadily points to a
        consistent edge. A jagged curve with deep{' '}
        <Link to="/glossary#drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">drawdowns</Link> followed by
        sharp recoveries points to uneven execution, or to a strategy that depends on an occasional large winner to
        pay for frequent losses.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Two traders who each made $5,000 over 100 trades can have very different curves: one a steady climb, the
        other a severe drawdown followed by a recovery. The profit is the same and the risk taken to earn it is
        not. Look at the slope, the depth of each drawdown and the time each took to recover. Note the dates where
        the curve goes flat or falls, because those are the periods to examine in the breakdowns that follow.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Hourly and daily patterns</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Break your trade data down by hour of the day and by day of the week to see when your edge is strongest.
        You might find that your Monday win rate is 20% higher than your Friday win rate, or that your trades
        taken between 9:30 and 10:30 AM account for 60% of your monthly profit while afternoon trades are net
        losers.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Part of a pattern like this comes from the market and part from you. The first hour of a session is often
        more volatile than the middle of the day, and in forex the conditions change with each{' '}
        <Link to="/resources/forex-market-hours" className="text-primary underline underline-offset-4 hover:text-primary/80">trading session</Link>.
        Your own concentration changes through the day as well. You do not need to know which cause is at work to
        act on the result. The{' '}
        <Link to="/blog/day-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">day trading journal</Link>{' '}
        article describes a time-of-day review that finds your most and least productive trading windows.
        Once you know them, trade more in the profitable windows and less in the others, and check again after
        another month, because a pattern built on a few dozen trades can disappear.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Symbol performance breakdown</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A symbol breakdown shows your win rate, average P&L, total profit, and trade count for each instrument. It
        often turns out that a small number of symbols produce most of the profit while the others break even or
        lose.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <Link to="/blog/forex-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">Forex traders</Link>{' '}
        might discover that their edge exists only on EUR/USD and GBP/USD, while their exotic pair trades lose
        steadily. Stock day traders might find that their strategy works on large caps with a high float and
        fails on low-float momentum names. In either case, dropping the losing symbols is usually quicker than
        learning to trade them well. Check the trade count before you decide: a symbol with five trades has not
        shown you anything yet.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Session analysis</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Session analysis looks at the quality of each trading session as a whole. For each session, track the
        total number of trades, gross P&L, net P&L after commissions, the maximum drawdown inside the session, the
        percentage of trades that followed your rules, and a rating of your emotional state.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Grouping by session shows the conditions behind your best and worst days.
        Perhaps your best sessions have fewer than 4 trades with full rule compliance, while your worst start
        with an early loss followed by{' '}
        <Link to="/blog/trading-psychology-managing-emotions" className="text-primary underline underline-offset-4 hover:text-primary/80">emotional escalation</Link>.
        You cannot see that by looking at one trade at a time.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Strategy performance comparison</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you trade more than one strategy or setup, tag each trade with the one you used and compare them. A
        breakout strategy might have a 35% win rate but a 1:3
        risk-to-reward, while a mean reversion strategy might show a 65% win rate with a 1:1.2 risk-to-reward. Both
        can be profitable. The breakdown tells you which one adds more to your overall result and which one
        needs work.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The comparison also shows whether a newer strategy adds to your results or takes away from them. A second
        or third strategy that performs below your main one still takes trades, attention and capital. If the
        numbers say so after a fair sample, drop the weaker strategy and put the time into the one that works.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Identifying and doubling down</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        All of this analysis leads to one action: put more of your time, attention, and capital where your edge is
        strongest, and reduce or stop the activity where it is weak.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Suppose your data shows that your best performance comes from trading two specific symbols during the morning
        session using a breakout strategy with strict{' '}
        <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">rule compliance</Link>.
        That is your edge for now. Trim your watchlist and stop trading in the afternoon. Try new strategies on
        small size or on paper, and keep them out of your main account until they have a sample of their own. Keep
        checking the breakdowns, because an edge can fade when market conditions change.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        In TradeQut, Analytics breaks your results down along the dimensions discussed here: symbol, strategy, session,
        weekday and hour on the Edge and Timing tabs, and mistakes and broken rules on the Behaviour tab, each with its
        number of trades so you can judge the sample.{' '}
        <Link to="/blog/how-to-review-trades" className="text-primary underline underline-offset-4 hover:text-primary/80">Review weekly</Link>,
        make one adjustment at a time, and check whether it improved results before you make the next one.
      </p>
    </>
  );
}
