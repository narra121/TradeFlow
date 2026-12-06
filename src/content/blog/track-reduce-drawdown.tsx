import { Link } from 'react-router-dom';
import { RbiAlertNote } from '@/content/components/RbiAlertNote';

export default function TrackReduceDrawdown() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">What is drawdown?</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <Link to="/glossary#drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">Drawdown</Link> measures
        the decline from a peak in your account equity to a subsequent trough. It is counted from the
        highest point the account has reached, which may be well above your starting balance, and it
        lasts until the account makes a new high. Drawdown is expressed as either a dollar amount or a
        percentage of the peak equity.
      </p>
      <div className="bg-card rounded-lg border border-border/50 p-4 mb-6">
        <p className="text-foreground font-mono text-center">
          Drawdown % = (Peak Equity − Trough Equity) / Peak Equity × 100
        </p>
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If your account reaches $52,000 and then drops to $45,000 before recovering, the drawdown is $7,000
        or 13.5%. Drawdown tells you what a return cost in risk. Two traders can end the year with the
        same return, but the one who got there with a 10% maximum drawdown took far less risk than the
        one who sat through a 40% drawdown, and would have found it easier to keep trading the plan.
        The{' '}
        <Link to="/blog/trading-drawdown-calculation" className="text-primary underline underline-offset-4 hover:text-primary/80">drawdown calculation</Link>{' '}
        article covers the formula in more detail, including how drawdown on balance differs from
        drawdown on equity.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The math of recovery</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        After a loss you need a larger percentage gain to get back, because the gain is earned on a
        smaller balance. The gap widens as the loss deepens:
      </p>
      <div className="bg-card rounded-lg border border-border/50 overflow-hidden mb-6">
        <div className="grid grid-cols-3 bg-muted/50 border-b border-border/50">
          <div className="px-4 py-3 font-semibold text-foreground text-sm">Drawdown</div>
          <div className="px-4 py-3 font-semibold text-foreground text-sm">Account value ($50k start)</div>
          <div className="px-4 py-3 font-semibold text-foreground text-sm">Gain needed to recover</div>
        </div>
        {[
          ['10%', '$45,000', '11.1%'],
          ['20%', '$40,000', '25.0%'],
          ['30%', '$35,000', '42.9%'],
          ['40%', '$30,000', '66.7%'],
          ['50%', '$25,000', '100.0%'],
          ['60%', '$20,000', '150.0%'],
          ['75%', '$12,500', '300.0%'],
        ].map(([loss, value, recovery], i) => (
          <div key={i} className={`grid grid-cols-3 ${i % 2 === 0 ? 'bg-card' : 'bg-muted/20'} ${i < 6 ? 'border-b border-border/30' : ''}`}>
            <div className="px-4 py-3 text-foreground font-mono text-sm">{loss}</div>
            <div className="px-4 py-3 text-muted-foreground text-sm">{value}</div>
            <div className="px-4 py-3 text-foreground font-semibold text-sm">{recovery}</div>
          </div>
        ))}
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A 10% drawdown is manageable, requiring an 11.1% gain to recover. But a 50% drawdown requires a
        100% gain just to break even. A trader who lets a drawdown run can spend months or years
        getting back to the old peak, which is why keeping losses small does more for an account than
        reaching for large gains.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Types of drawdown</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Three kinds of drawdown are worth tracking, and each answers a different question:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Daily drawdown</strong> is the maximum loss within a single
          trading day, measured from the day's starting equity. If you begin the day at $50,000 and drop to
          $48,500 before ending at $49,200, your daily drawdown was $1,500 or 3%. Day traders use it as
          a hard stop rule: once you hit your daily drawdown limit, you stop
          trading for the day.
        </li>
        <li>
          <strong className="text-foreground">Trailing drawdown</strong> (also called running drawdown) is
          the decline from the highest equity point reached so far, updated as your equity moves. Some
          prop firms use a trailing limit that moves up with your profits, so as your account grows,
          the level you must stay above rises as well.
        </li>
        <li>
          <strong className="text-foreground">Maximum drawdown</strong> is the largest peak-to-trough decline
          over the entire life of the account or a defined measurement period. It is the figure that
          prop firms, and anyone deciding whether to put money behind a strategy, look at first,
          because it shows the worst loss the strategy has produced so far.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Why prop firms care about drawdown</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Proprietary trading firms place strict drawdown limits on funded accounts because the limits
        cap what the firm can lose on an account. A common structure, used by FTMO and others, has
        two drawdown rules:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">5% daily drawdown limit:</strong> Your account cannot lose more
          than 5% from the starting balance of any given day. If your account starts at $100,000, you cannot
          drop below $95,000 during that session.
        </li>
        <li>
          <strong className="text-foreground">10% maximum drawdown limit:</strong> Your account cannot decline
          more than 10% from the initial starting balance at any point. On a $100,000 account, your equity
          must never touch $90,000.
        </li>
      </ul>
      <RbiAlertNote listed={['FTMO']} />
      <p className="text-muted-foreground leading-relaxed mb-4">
        Breaking either rule usually ends the funded account at once. Your strategy might be
        profitable over 12 months and still lose the account in a single undisciplined week. Each firm
        sets its own figures, reference balance and daily reset time, so read the firm's current
        rules. The{' '}
        <Link to="/resources/prop-firm-drawdown-calculator" className="text-primary underline underline-offset-4 hover:text-primary/80">prop firm drawdown calculator</Link>{' '}
        works out the room left under both limits for the rules you enter. Tracking drawdown in a
        journal lets you practice staying within such limits before you pay for a challenge.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Strategies to reduce drawdown</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Keeping drawdown small comes from position sizing, rules set in advance, and noticing your own
        state. These five measures work together:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Fixed percentage position sizing.</strong> Risk no more than 1 to 2%
          of your account on any single trade. With 1% risk, five consecutive losses create a drawdown
          of about 5%, which takes only a slightly larger gain to recover.{' '}
          <Link to="/blog/position-sizing-fixed-risk" className="text-primary underline underline-offset-4 hover:text-primary/80">Fixed-risk position sizing</Link>{' '}
          shows how to turn the percentage into a position size.
        </li>
        <li>
          <strong className="text-foreground">Daily loss limits.</strong> Set a hard stop at 2 to 3% daily loss.
          Once you hit it, close all positions and stop trading for the day. The limit is there to stop
          revenge trading from turning a bad day into a much worse one.
        </li>
        <li>
          <strong className="text-foreground">Scale down after losses.</strong> If you hit 50% of your daily
          or weekly loss limit, reduce position size by half. Losses then come more slowly and the
          capital you have left lasts longer. Go back to full size only after you record winning trades
          at the reduced size.
        </li>
        <li>
          <strong className="text-foreground">Take breaks after losing streaks.</strong> Three consecutive
          losses should trigger a pause of at least one hour, or the rest of the day. A losing streak
          narrows your attention and makes impulsive trades more likely, and a break gives that time
          to pass.
        </li>
        <li>
          <strong className="text-foreground">Diversify across setups.</strong> Do not put all your risk
          into one trade idea or into positions that move together. If you are long EUR/USD, GBP/USD
          and AUD/USD at once, a jump in the dollar hits all three, just as a sector sell-off hits
          three tech stocks held together. Spread risk across setups that do not move together.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Using your journal to identify drawdown causes</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A trading journal lets you find out why a drawdown happened. TradeQut's analytics
        dashboard lets you filter trades by date range to isolate losing periods. Look at your
        worst stretches and ask: were you overtrading, ignoring your{' '}
        <Link to="/blog/risk-reward-ratio-guide" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-reward
        ratios</Link>, or trading outside your best hours?
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Review your maximum consecutive losses, the instruments you traded during the drawdown, and whether
        you followed your rules. The biggest drawdowns often come from{' '}
        <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">broken rules</Link> more
        than from bad market conditions, and you can test that when each trade is marked with the rules
        it broke. If 80% of a drawdown came from trades where you ignored
        your own stop-loss rule, the thing to fix is the rule-breaking, and the strategy can stay as it is. Read the drawdown figures together with your{' '}
        <Link to="/blog/trading-metrics-that-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">other trading
        metrics</Link> for a fuller view of how you manage risk.
      </p>
    </>
  );
}
