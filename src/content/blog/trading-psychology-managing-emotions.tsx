import { Link } from 'react-router-dom';

export default function TradingPsychologyManagingEmotions() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The fear and greed cycle</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Fear and greed act on every trader, whatever their experience. Fear makes you exit winning trades too early,
        skip valid setups, and hold a loser past your stop because taking the loss feels worse than waiting. Greed
        makes you overtrade, chase entries, and take positions bigger than your{' '}
        <Link to="/blog/build-trading-plan" className="text-primary underline underline-offset-4 hover:text-primary/80">trading plan</Link> allows.
        You will not get rid of either one, and you do not need to. What you can do is notice when one of them is
        making your decisions and have a rule ready for that moment.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The cycle is predictable. After a series of winning trades, confidence turns into overconfidence, positions
        get larger and entries get sloppier. After a losing streak, fear takes over and you hesitate or pass on
        valid setups. Knowing which phase you are in is the first step, and it is hard to judge from the inside. A
        written record of each trade shows it: position sizes creeping up after wins, or setups skipped after
        losses.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Recognizing tilt: emotional escalation</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Tilt is a poker term for a state in which emotion has taken over and you stop deciding by your rules. In
        trading, tilt typically follows a painful loss or a string of losses. You feel angry, frustrated, or
        desperate to make the money back, and you start taking trades that break your rules. The most common form
        is the revenge trade: going straight back into the market to win back what was just lost. The{' '}
        <Link to="/case-studies/revenge-trading-to-discipline" className="text-primary underline underline-offset-4 hover:text-primary/80">revenge trading scenario</Link>{' '}
        compares trades taken straight after a loss with the rest and describes a cooling-off rule for them.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Tilt compounds losses. One bad trade becomes three, then five. Position sizes increase.{' '}
        <Link to="/glossary#stop-loss" className="text-primary underline underline-offset-4 hover:text-primary/80">Stop losses</Link> get ignored
        or removed. By the time you calm down, the account can be badly damaged. Learn your own early signs, such
        as a raised heart rate, anger at the market, or the urge to re-enter immediately after a loss, so that you
        can act before the second trade.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The simplest protection is a hard rule: after two consecutive losses, stop trading for the session.
        This is one of the{' '}
        <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">trading rules that matter most</Link>.
        You make the decision in advance, so you do not have to make it while you are upset.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">How data counters bias</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        You cannot see your own biases while you are trading. Confirmation bias makes you notice the evidence that
        supports the position you already hold. Recency bias makes you judge your strategy by the last few trades.
        Anchoring bias fixes your attention on one price level, such as your entry, and stops you adjusting when
        the market has moved beyond it.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A journal gives you something to check those impressions against. When you journal every trade and review
        your performance through{' '}
        <Link to="/blog/trading-analytics-find-edge" className="text-primary underline underline-offset-4 hover:text-primary/80">analytics</Link>,
        some of them turn out to be wrong. You might feel that you trade badly on Fridays while your data
        shows that Friday is your most profitable day. You might feel that a particular symbol always stops you
        out while your journal shows a 62% win rate on that instrument. When the feeling and the record disagree,
        go with the record, provided it has enough trades behind it.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Journaling emotional state per trade</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Add one field to your trading journal: an emotional state score. Before or after each
        trade, rate your emotional state on a scale of 1 to 5, where 1 represents calm and focused, and 5 represents
        highly emotional, anxious, or frustrated.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li><strong className="text-foreground">1 - Calm:</strong> Clear-headed, patient, following the plan without internal resistance.</li>
        <li><strong className="text-foreground">2 - Slightly alert:</strong> A minor emotional response, perhaps from a recent win or loss, but still in control.</li>
        <li><strong className="text-foreground">3 - Neutral with pressure:</strong> Aware of emotional pull but managing it. Common during volatile sessions.</li>
        <li><strong className="text-foreground">4 - Elevated:</strong> Noticeable anxiety, impatience, or excitement. Decision quality may be compromised.</li>
        <li><strong className="text-foreground">5 - Tilted:</strong> Full emotional escalation. Should not be trading at all.</li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The score takes a few seconds to record. Once you have 100 or more
        trades with emotion scores attached, you can see whether your win rate and average{' '}
        <Link to="/glossary#pnl" className="text-primary underline underline-offset-4 hover:text-primary/80">P&L</Link> change with your
        emotional state at entry. Compare the trades taken at emotional level 1 or 2 with the trades taken at
        level 4 or 5. If the second group does clearly worse, you have a measured reason to stop trading when you
        reach that level.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Patterns between emotions and outcomes</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        After several weeks of journaling with emotion scores, you can set the scores against your other fields.
        Things to look for: whether your overtrading days are the ones rated 4 or 5; whether your
        average hold time shortens at higher scores, so that you exit winners early; whether you break more rules
        on afternoons after a losing morning; and whether your best trades come from a calm, prepared state early
        in the session.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Each finding can become a rule. If your results get worse after emotional level 3, stop trading when you
        notice that you have reached it. If your afternoon trades
        underperform, restrict your trading to the morning session. The{' '}
        <Link to="/blog/day-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">day trader's review cycle</Link>{' '}
        is a good routine for checking these time-of-day patterns.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Building emotional discipline</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        You cannot stop the feelings, so emotional discipline comes down to arrangements that keep you from
        acting on them. There are three layers: prevention, detection, and recovery.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Prevention is a complete trading plan with hard limits on daily losses and trade counts. Detection
        is the emotional state score on every trade, which shows you when discipline is slipping. Recovery is
        a routine for when you have lost control: step away from the screen, review your
        journal, or take a short walk before you decide whether to trade again.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The emotional swings do not go away. With regular journaling and a{' '}
        <Link to="/blog/how-to-review-trades" className="text-primary underline underline-offset-4 hover:text-primary/80">weekly review</Link>{' '}
        you catch them earlier, and the journal shows what they cost you. If your own numbers show that trades
        taken calmly and inside your rules do better than the rest, you have a reason to follow your process that
        does not depend on willpower.
      </p>
    </>
  );
}
