import { Link } from 'react-router-dom';

export default function PropTradingChallenges() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">How prop trading challenges work</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Proprietary trading firms such as FTMO offer a funded account to
        traders who pass an evaluation. You pay a fee and receive a simulated account with a set of rules. If you
        meet the profit target without breaking a rule, you move to a funded account and keep a percentage of
        the profits, typically 70 to 90 percent. FTMO is named as an example only. TradeQut is not affiliated
        with any prop firm and recommends none, and each firm's fees, targets and limits change, so its own rules
        page is the authority.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you trade from India: the Reserve Bank of India publishes an{' '}
        <a
          href="https://rbi.org.in/scripts/bs_viewcontent.aspx?Id=4235"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Alert List
        </a>{' '}
        of entities that are not authorised to deal in forex under FEMA or to run a forex electronic trading platform.
        RBI says the list is not exhaustive, so a firm missing from it should not be assumed to be authorised. Check
        RBI&apos;s current list before you pay for a challenge.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Many challenges have two phases. Phase 1 sets a profit target (usually 8 to 10% of
        the account), and Phase 2 a smaller one (usually 5%). Time limits, where a firm sets them, have
        typically been 30 days for the first phase and 60 days for the second. Drawdown limits apply in both
        phases. Some firms offer one-phase evaluations or instant funding options, but all of them test the same
        thing: whether you can reach the target while keeping to your{' '}
        <Link to="/glossary#position-sizing" className="text-primary underline underline-offset-4 hover:text-primary/80">risk management</Link>.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The two rules that matter most</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Rule sets vary between firms, but two limits decide most challenges: the daily
        drawdown limit and the maximum drawdown limit. The daily drawdown limit (typically 4 to 5% of starting
        balance) ends the challenge if your account drops by that amount in a single day. The maximum drawdown
        limit (typically 8 to 12% from the starting or highest balance) is the cap on your total loss over the
        whole challenge. Firms measure both in different ways: from the initial balance or the day's opening
        balance, on balance or on equity, static or trailing. The{' '}
        <Link to="/resources/prop-firm-drawdown-calculator" className="text-primary underline underline-offset-4 hover:text-primary/80">prop firm drawdown calculator</Link>{' '}
        takes those choices and shows the room you have left today.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The limits are hard. If you enter a trade that moves against you by more than your daily limit, the
        challenge ends even if you close the trade a moment later. That makes{' '}
        <Link to="/glossary#position-sizing" className="text-primary underline underline-offset-4 hover:text-primary/80">position sizing</Link>{' '}
        the skill a challenge tests hardest. A trader who risks 3% of the account on one trade
        can hit the daily limit with two losses. A trader who risks 0.5% per trade reaches the tighter of those
        daily limits only on the eighth consecutive loss.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Before every trade in a challenge, know how much room you have. If you have already lost 2% for the day
        and your daily limit is 5%, you have 3% left, and the next trade has to be sized against that smaller
        figure, with something in reserve for slippage. The{' '}
        <Link to="/resources/position-size" className="text-primary underline underline-offset-4 hover:text-primary/80">position size calculator</Link>{' '}
        turns the money you can risk and your stop distance into a lot size.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Why traders fail challenges</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Pass rates differ by firm and are rarely published in full, so check a firm&apos;s own statistics instead of
        relying on a number from an article. A common reason for failing is breaking the drawdown rules, often by
        oversizing positions in an attempt to reach the profit target quickly.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The fee itself pushes people to oversize. A trader who paid $500 for a $100,000
        account evaluation wants to make the money count, trades aggressively, and hits
        the drawdown limit. The fee is spent whether you pass or fail, so treat it as a sunk
        cost. Trade the account as if it were your own money, using the same conservative{' '}
        <Link to="/blog/build-trading-plan" className="text-primary underline underline-offset-4 hover:text-primary/80">trading plan</Link> you
        would use on a personal account. A slower route to the target that stays inside the limits is still a
        pass.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">How journaling prevents challenge failures</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        During a challenge, a journal keeps your position against the limits in front of you. If you log every
        trade as you close it, you know your current daily
        loss, your distance from the maximum{' '}
        <Link to="/glossary#drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">drawdown</Link> limit, and
        whether your last few trades look like the start of tilt: bigger size, shorter gaps between trades. The
        firm's dashboard has the official figures. The journal adds the reasons behind them.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Your journal from before the challenge tells you what to expect from
        yourself. What is your actual win rate over the last 200 trades? What is your average{' '}
        <Link to="/glossary#risk-reward-ratio" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-to-reward ratio</Link>?
        What is your maximum losing streak? If your worst historical losing streak is 7 trades and your
        risk per trade is 0.75%, a repeat of that streak would cost about 5.25%. That is inside the usual
        maximum drawdown limits but more than a typical daily limit, so it also tells you how many losses you
        can afford in one day. Without these numbers you are guessing at your risk per trade, with the
        evaluation fee at stake. The{' '}
        <Link to="/case-studies/ftmo-challenge-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">prop-firm loss limits scenario</Link>{' '}
        follows both limits trade by trade in a journal.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">A challenge journal strategy: the daily checklist</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        During a challenge, run your journal to a fixed daily checklist with three parts: before the session,
        during it, and after it.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li><strong className="text-foreground">Pre-session:</strong> Record your current account balance, calculate today's maximum allowable loss (daily drawdown limit minus any unrealized losses), determine your maximum position size based on that allowable loss, and check the economic calendar for news events.</li>
        <li><strong className="text-foreground">During session:</strong> Log each trade immediately with entry price, stop loss, and position size. After each trade, update your running daily P&L. If you hit 50% of your daily limit, reduce your position size by half for the remaining session.</li>
        <li><strong className="text-foreground">Post-session:</strong> Record final daily P&L, mark which{' '}
          <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">trading rules</Link> you followed and broke, note your emotional state, and calculate your remaining buffer to the maximum drawdown limit.</li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The checklist takes about 5 minutes per day, which is little against a challenge fee of hundreds of
        dollars. Keep using it on the funded account once you pass.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Passing and beyond</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A funded account usually carries drawdown rules like those of the evaluation, and breaking them means
        losing the account. So the routine does not change after you pass: keep journaling, keep to your rules,
        and keep reviewing your data.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        TradeQut has{' '}
        <Link to="/blog/trading-analytics-find-edge" className="text-primary underline underline-offset-4 hover:text-primary/80">analytics</Link>{' '}
        that track your equity curve, drawdown levels, and rule compliance over time. You can set goals like
        "maintain maximum drawdown under 4%" and check each week and month against them; see the{' '}
        <Link to="/prop-firm-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">prop firm trading journal</Link>{' '}
        page for what it tracks and what it does not. The{' '}
        <Link to="/blog/day-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">daily review cycle</Link>{' '}
        is the routine that keeps you looking at those numbers.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Start journaling before your next challenge, so that you go in knowing your win rate, your longest
        losing streak and the risk per trade that streak allows. Carry the habit through the evaluation,
        and keep it going once funded.
      </p>
    </>
  );
}
