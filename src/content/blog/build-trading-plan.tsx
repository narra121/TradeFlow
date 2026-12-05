import { Link } from 'react-router-dom';

export default function BuildTradingPlan() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">What a trading plan is (and what it is not)</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A trading plan is wider than a strategy. A strategy tells you when to buy and sell. A trading plan also says how
        much you risk, when you stop for the day and how you review, and you write it before the market opens, so that
        the decisions are already made when money is on the line.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The strategy is one part of the plan. The rest covers how much capital you risk on a single trade, what you do
        after three consecutive losses, and how often you sit down and review your performance. A strategy with an edge
        can still lose money when it is traded at a different size every day or dropped after two losses. The plan is
        what keeps the execution the same from one trade to the next.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Writing it down feels like paperwork, and charts are more interesting. A written plan has one use that an
        unwritten one cannot have: you can compare what you did with what you said you would do.{' '}
        <Link to="/blog/prop-trading-challenges" className="text-primary underline underline-offset-4 hover:text-primary/80">Prop firm challenges</Link>{' '}
        apply the same idea from outside, with the firm's loss limits in place of your own.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The 7 components of a complete trading plan</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A complete plan has these seven parts. You can add more, but none of these should be missing.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Entry criteria:</strong> Name the instruments and hours you trade, then the
          conditions that must be met before you open a trade: the technical setup (breakout, pullback, reversal
          pattern), the timeframe confirmation, and any filters like volume or volatility thresholds. If your criteria
          are vague, your entries will be inconsistent.
        </li>
        <li>
          <strong className="text-foreground">Exit criteria:</strong> Plan your exits before you enter. Specify your{' '}
          <Link to="/glossary#take-profit" className="text-primary underline underline-offset-4 hover:text-primary/80">take profit</Link> target,
          your <Link to="/glossary#stop-loss" className="text-primary underline underline-offset-4 hover:text-primary/80">stop loss</Link> level,
          and any conditions that would cause you to close early (such as a time-based exit or a reversal signal).
        </li>
        <li>
          <strong className="text-foreground">Risk per trade:</strong> Set the maximum percentage of your account you
          will risk on any single trade. A common range is between 0.5% and 2%. The number does not change with how
          confident you feel about a setup.
        </li>
        <li>
          <strong className="text-foreground">Position sizing:</strong> Calculate your{' '}
          <Link to="/glossary#position-sizing" className="text-primary underline underline-offset-4 hover:text-primary/80">position size</Link> from
          your risk per trade and your stop distance, so that every trade carries the same money risk whatever the
          instrument or the width of the stop. The{' '}
          <Link to="/resources/position-size" className="text-primary underline underline-offset-4 hover:text-primary/80">position size calculator</Link>{' '}
          does the arithmetic.
        </li>
        <li>
          <strong className="text-foreground">Daily and weekly limits:</strong> Set a maximum number of trades per day
          and a maximum loss per day and per week. When you hit a limit, you stop trading. The limits are there to prevent{' '}
          <Link to="/blog/day-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">overtrading</Link> and
          to cap what one bad day can cost.
        </li>
        <li>
          <strong className="text-foreground">Pre-market routine:</strong> Write down what you do before the session
          starts: review the economic calendar, mark your levels, check overnight price action, and set your bias. With
          a fixed routine, the first trade of the day comes from the plan.
        </li>
        <li>
          <strong className="text-foreground">Review schedule:</strong> Put weekly and monthly reviews of your trading
          data in your calendar. Look at win rates, average risk-reward, and whether you followed your plan. The{' '}
          <Link to="/blog/how-to-review-trades" className="text-primary underline underline-offset-4 hover:text-primary/80">weekly review routine</Link>{' '}
          has a checklist for it.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Plan vs. reality tracking</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Writing a plan is the quick part. Following it is harder, and the difference between what the plan says and what
        you do is worth recording on every trade. Tag each trade as following the plan or breaking it, and note which
        rule it broke.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        After a few weeks of tags you can see where the plan fails. You might discover that you follow your plan in the
        morning but abandon it in the afternoon when fatigue sets in, or that you follow entry rules consistently but
        move your stop loss too early. A{' '}
        <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">rule-based framework</Link>{' '}
        makes this measurable: each rule is either kept or broken on each trade, so you can count the breaks and add up
        what they cost.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">When to update your plan</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Your plan should change as you gain experience and as market conditions change, but on a schedule. Never modify
        it during a live trading session, or straight after a losing streak, when you are least able to judge it.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The right time to update your plan is during your scheduled review. Look at your data over the past 30 to 50
        trades. If you keep breaking a rule and it costs you nothing, the rule may need adjusting. If a new pattern in
        your data suggests an opportunity, test it on paper before adding it to your live plan. Change one rule at a
        time and keep a dated note of every change, so that you can tell which changes helped and which ones hurt.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Using TradeQut to track plan compliance</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        TradeQut tracks plan compliance through your rules. When you log a trade, you mark the rules it broke in the
        Broken rules field. The{' '}
        <Link to="/blog/trading-analytics-find-edge" className="text-primary underline underline-offset-4 hover:text-primary/80">analytics dashboard</Link>{' '}
        then shows what each broken rule cost, and the Goals &amp; rules page shows every rule week by week with its
        streak.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        You can also set weekly or monthly limits from your plan, such as a maximum number of trades and a maximum
        drawdown, and the dashboard shows where you stand against them every day. Set beside your{' '}
        <Link to="/glossary#pnl" className="text-primary underline underline-offset-4 hover:text-primary/80">P&L</Link>, the
        rule breaks show what leaving the plan has cost you in money, which is a more persuasive reason to follow it
        tomorrow than a general belief in discipline.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The loop works in any tool, a spreadsheet included: write the plan, tag every trade against it, review weekly,
        and change the plan only at a review.
      </p>
    </>
  );
}
