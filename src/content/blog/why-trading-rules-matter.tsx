import { Link } from 'react-router-dom';

export default function WhyTradingRulesMatter() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Signals vs. rules</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A trading signal tells you what the market is doing. A trading rule tells you what you are allowed to do in
        response. Signals come from outside: a moving average cross, a support bounce, a volume spike. Rules are
        limits you set on yourself in advance, such as how many trades you take in a day or how much you risk on
        one. Signals get most of the attention, because strategies, indicators and courses are all about them. But
        an edge only shows up if you trade it the same way each time, and the rules are what make that happen. They
        decide whether a good signal is traded at a sensible size and whether a bad day ends after two losses or
        after ten.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Rules protect you from decisions made in the middle of a trade. When a position is moving for or against
        you, you are either pleased or worried, and in that state even experienced traders act on impulse. A rule
        moves the decision to a calm moment. You choose the action before the situation arises, and during the
        trade you only have to carry it out.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The consistency framework</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        An edge is a small average advantage that only appears over a large number of trades taken the same way. If
        you size by feel, skip some signals and chase others, each trade is a different bet. Your results then say
        little about the strategy, even when the strategy has an edge. Rules keep the process the same from trade
        to trade, so the sample means something.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Rules fall into three groups: <strong className="text-foreground">pre-trade rules</strong> that
        determine whether you are allowed to trade at all today, <strong className="text-foreground">in-trade rules</strong>{' '}
        for managing open positions, and <strong className="text-foreground">post-trade rules</strong>{' '}
        for your review and for what you do after a loss. A complete{' '}
        <Link to="/blog/build-trading-plan" className="text-primary underline underline-offset-4 hover:text-primary/80">trading plan</Link> has
        rules in all three.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">5 trading rules every trader should consider</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The five rules below are examples to adapt. Each one targets a common way of losing money: overtrading,
        trading on after losses, a poor payoff, oversized positions and news volatility. The numbers are starting
        points, so set your own from your journal.
      </p>
      <ul className="list-disc pl-6 space-y-4 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Maximum 3 trades per day.</strong> Every trade costs spread or
          commission, and the more trades you take in a day, the more of them are setups you forced. A cap makes
          you choose. Your{' '}
          <Link to="/blog/day-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">day trading journal</Link> shows
          the trade number in the day after which your results turn negative, and that is where to set the cap.
        </li>
        <li>
          <strong className="text-foreground">No trading after 2 consecutive losses.</strong> Two losses in a row is a
          signal to stop and reassess. Either market conditions have changed and your strategy does not fit them
          today, or your execution has slipped. In both cases the next trade is likely to be worse than your
          average. Walk away, review your journal, and come back the next session.
        </li>
        <li>
          <strong className="text-foreground">Minimum 1:2 risk-to-reward ratio.</strong> Do not enter a trade where the
          potential profit is less than twice the potential loss. At a 1:2{' '}
          <Link to="/glossary#risk-reward-ratio" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-to-reward ratio</Link>{' '}
          one win pays for two losses, so you break even at one win in three and a 34% win rate is already
          profitable before costs. The ratio only helps if the target is one the market reaches often enough. The{' '}
          <Link to="/resources/risk-reward" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-reward calculator</Link>{' '}
          gives the break-even win rate for any ratio.
        </li>
        <li>
          <strong className="text-foreground">No single position risking more than 2% of account.</strong> This is the
          base rule of{' '}
          <Link to="/glossary#position-sizing" className="text-primary underline underline-offset-4 hover:text-primary/80">risk management</Link>,
          and the arithmetic of a losing run shows why. If you risk 2% per trade, it takes 35 consecutive losses to
          lose half your account. At 5% per trade it takes 14. At 10%, just 7.{' '}
          <Link to="/blog/position-sizing-fixed-risk" className="text-primary underline underline-offset-4 hover:text-primary/80">Fixed-risk position sizing</Link>{' '}
          turns the percentage into a position size.
        </li>
        <li>
          <strong className="text-foreground">No trading during major news events.</strong> Releases like Non-Farm
          Payrolls, FOMC announcements, and CPI move prices fast in a direction nobody can predict.
          Spreads widen and stops fill at worse prices than you set.{' '}
          <Link to="/blog/forex-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">Forex traders</Link> are
          the most exposed. Unless your strategy is built for news volatility, stay out of the market
          around these releases.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Tracking rule compliance</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A rule you do not track is only an intention. Tag every trade in your journal with any rule it broke. Over
        time this gives you a compliance percentage for each rule, and you can see which rules you keep and which
        ones you break.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        In TradeQut you define your rules once on the Goals &amp; rules page, and mark the rules a trade broke in its
        Broken rules field. The rules table then shows each rule for the current week, what its breaks cost, the last
        eight weeks and the current streak, and Analytics totals the cost of each broken rule. You might find that
        you keep your position sizing rule every time but break your daily trade limit most weeks, and then you
        know which rule to work on.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Give yourself a compliance target, such as "follow all five rules on at least 85% of trades this month", and
        check it in your monthly review against the count of broken rules. If you miss the target, the count for
        each rule shows which one to work on next month.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">How broken rules correlate with losses</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The best argument for your rules is in your own data. Split your trades into two
        groups, those where all rules were followed and those where at least one rule was broken, and compare
        them on win rate, average{' '}
        <Link to="/glossary#pnl" className="text-primary underline underline-offset-4 hover:text-primary/80">P&L</Link> and{' '}
        <Link to="/glossary#drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">drawdown</Link>. If the
        rule-following group does better, the rules are earning their place. If it does not, the rules need
        revisiting. Either way the answer comes from your own trades.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        When the rule-breaking group does worse, the usual reason is the state you were in when you broke the rule:
        a revenge trade after a loss, a bigger size after a winning streak, or a forced trade in a slow market. The
        rule was written to keep you out of those trades, so the trades that break it are the ones it was meant to
        stop.{' '}
        <Link to="/blog/trading-psychology-managing-emotions" className="text-primary underline underline-offset-4 hover:text-primary/80">Managing emotions with data</Link>{' '}
        covers how to record that state on each trade.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Run the comparison every month. Seeing that your rule-breaking trades cost you $2,400 last month while your
        rule-following trades earned $3,800 (a hypothetical example) is a stronger reason to comply than a
        resolution to be more disciplined. If the breaks of one rule cost nothing over several months, loosen or
        drop that rule and keep the ones that pay.
      </p>
    </>
  );
}
