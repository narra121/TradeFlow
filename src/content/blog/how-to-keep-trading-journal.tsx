import { Link } from 'react-router-dom';

export default function HowToKeepTradingJournal() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Why every trader needs a journal
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Without a journal you judge your trading from memory, and memory keeps a poor record of
        decisions made with money at risk.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        You might remember a winning trade from last Tuesday. You probably do not remember that
        you entered it fifteen minutes too early, risked twice your normal position size, and
        only profited because the market gapped in your favor overnight. Remembered as a plain
        win, that trade teaches you to do the same again.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A journal turns an impression like "I think I trade better in the morning" into a number
        you can check. It might show, for example, that your{' '}
        <Link to="/glossary/win-rate" className="text-primary underline underline-offset-4 hover:text-primary/80">
          win rate
        </Link>{' '}
        between 9:30 and 11:00 AM is 62%, compared to 38% after 2:00 PM. You cannot get that from
        memory, and from a complete log it takes a minute.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        What to record in every trade
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        An entry should hold enough for you to reconstruct the decision weeks or months later. At
        minimum, record these fields:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Symbol and direction</strong>: what you traded and
          whether you went long or short.
        </li>
        <li>
          <strong className="text-foreground">Entry and exit prices</strong>: the exact prices at
          which you opened and closed the position.
        </li>
        <li>
          <strong className="text-foreground">Planned stop and target</strong>: where you would get
          out if wrong and if right, written before you enter. Without the stop there is no risk
          figure to judge the result against.
        </li>
        <li>
          <strong className="text-foreground">Position size</strong>: how many lots, shares, or
          contracts you traded.
        </li>
        <li>
          <strong className="text-foreground">Date and time</strong>: when you entered and exited,
          including the trading session.
        </li>
        <li>
          <strong className="text-foreground">Fees</strong>: commission, swap, brokerage and taxes,
          so that the result you record is what reached your account.
        </li>
        <li>
          <strong className="text-foreground">Profit or loss</strong>: the realized{' '}
          <Link to="/glossary#pnl" className="text-primary underline underline-offset-4 hover:text-primary/80">
            P&L
          </Link>{' '}
          in your account currency.
        </li>
        <li>
          <strong className="text-foreground">Setup or strategy</strong>: the specific pattern or
          signal that prompted the trade (breakout, pullback, mean reversion, etc.).
        </li>
        <li>
          <strong className="text-foreground">Screenshots</strong>: a chart screenshot at entry and
          exit showing your marked levels.
        </li>
        <li>
          <strong className="text-foreground">Emotional state</strong>: were you calm, anxious,
          impatient, or overconfident?
        </li>
        <li>
          <strong className="text-foreground">Mistakes and lessons</strong>: what you did wrong,
          any rule you broke, and what you would do differently next time.
        </li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        It looks like a lot, and the first few entries are slow. Once you have a{' '}
        <Link
          to="/blog/trading-journal-template"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          consistent template
        </Link>
        , filling in each field takes under two minutes per trade. With a{' '}
        <Link to="/blog/importing-trades-from-broker" className="text-primary underline underline-offset-4 hover:text-primary/80">
          broker file import
        </Link>
        , the prices, sizes and times are already filled in and you only add the reasoning.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        The psychological benefits of journaling
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Writing an entry also makes you slow down. To describe your state in words ("I felt
        impatient after two hours without a setup and forced a trade on a weak signal") you have
        to notice it first, and that is hard to learn from trading alone.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Journaling also makes you accountable to yourself. When you know you will have to record
        a{' '}
        <Link to="/blog/mistakes-new-traders-make" className="text-primary underline underline-offset-4 hover:text-primary/80">
          revenge trade
        </Link>{' '}
        or a broken rule, you are more likely to pause before clicking the button.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        After some months the journal becomes a textbook about your own trading. A course
        explains setups in general. Your journal shows what happened when you traded them, in
        your markets, with your capital and your habits.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        How to build the journaling habit
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The usual way to fail at journaling is to attempt too much too soon. If you sit down after
        a volatile day with twelve trades and try to write paragraphs about each one, you will
        stop within a week. These four habits keep it going:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Start small.</strong> Begin with three fields:
          symbol, P&L, and one sentence about why you took the trade. Add the others once that
          is routine.
        </li>
        <li>
          <strong className="text-foreground">Log during the session, not after.</strong> Entering
          a trade while it is fresh takes seconds. By the evening you are reconstructing it from
          memory, which is the thing the journal is meant to replace.
        </li>
        <li>
          <strong className="text-foreground">Set a fixed review time.</strong> Pick one day per week,
          such as Sunday evening, and spend 20 to 30 minutes reading through your entries. The
          entries only change how you trade once you read them back.
        </li>
        <li>
          <strong className="text-foreground">Use a template.</strong> A form with fixed fields and
          pick lists removes the decision of "what should I write?", so logging becomes routine.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Common excuses (and why they do not hold up)
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">"I do not have time."</strong> Logging a trade takes
        under two minutes with a template. If you had time to place the trade, you have time to
        record it. An hour spent reviewing past trades is also usually worth more than another
        hour of watching charts without a plan.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">"I remember my trades."</strong> You remember the
        outcome and lose the context. Three months from now, you will not recall whether you
        entered that EUR/USD trade because of a breakout pattern or because you were bored after
        lunch.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">"It does not actually help."</strong> A journal that
        you never review does not help; that much is true. A journal paired with a{' '}
        <Link to="/blog/how-to-review-trades" className="text-primary underline underline-offset-4 hover:text-primary/80">
          weekly review routine
        </Link>{' '}
        is a practical way to learn what is working for you. It makes no promise about results,
        but it records what you did, and patterns show up in it that you cannot see while you trade.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Getting started</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you have never kept a trading journal, start with your most recent trade. Write down
        the symbol, your P&L, and one sentence about your decision. Do the same for the next
        trade, and add fields from the list above as the habit settles.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        For a structured approach,{' '}
        <Link to="/signup" className="text-primary underline underline-offset-4 hover:text-primary/80">
          TradeQut
        </Link>{' '}
        provides a ready-made journal with built-in analytics, chart screenshots, goal tracking,
        and{' '}
        <Link to="/glossary/profit-factor" className="text-primary underline underline-offset-4 hover:text-primary/80">
          profit factor
        </Link>{' '}
        calculations. Every account starts with a 14-day free trial with every Pro feature and no
        card; after it, Pro keeps the journal writable and without Pro it is read-only.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-6">
        Whichever tool you use, the method is the same: enter every trade the day you take it,
        and read the record back once a week.
      </p>
    </>
  );
}
