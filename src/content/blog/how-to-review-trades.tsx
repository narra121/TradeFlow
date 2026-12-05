import { Link } from 'react-router-dom';

export default function HowToReviewTrades() {
  return (
    <>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Logging trades is step one. A journal that nobody reviews is only a record, so step two is
        reading it back. Once a week is a workable interval, because a week holds enough trades to
        show a pattern and you still remember taking them. The six-step weekly
        review below works from the journal alone: the week's trades with their notes,
        screenshots and tagged mistakes.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Why weekly reviews beat daily reviews
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A daily review sounds disciplined, but one day of data is too small a sample. If you took
        three trades today and two were winners, the day's win rate was 67%. Tomorrow, with one
        winner in five trades, it would be 20%. Neither number describes how you trade, and acting
        on either means changing your method because of a handful of trades.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A week gives an active day trader something like 15 to 40 trades, which is enough to start
        comparing. You can check whether a losing Monday was a one-off or part of a habit of
        overtrading on Monday mornings, and whether your strategy did better in trending markets
        than in choppy ones. A swing trader gets 5 to 10 trades a week, so the weekly numbers are
        thinner and the same checks need a few weeks of reviews read side by side.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Reviewing each trade in isolation also pushes you to fix things that are not broken. A
        trade that lost money may have been a setup from your plan, executed well, that did not
        work out. That is expected. You need a group of similar trades to tell an execution
        problem from normal variance.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Keep one daily habit all the same. Fill in the notes, the screenshot and any mistake on
        each{' '}
        <Link to="/blog/how-to-keep-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">
          journal entry
        </Link>{' '}
        the day you take the trade, while you remember why you took it. The weekly review works
        from those entries.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        The weekly review checklist
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Work through these six steps every week. Once you know them, the whole review takes 20 to
        30 minutes.
      </p>
      <ol className="list-decimal pl-6 space-y-3 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Check your numbers.</strong> Open your journal and look
          at the week's summary:{' '}
          <Link to="/glossary/win-rate" className="text-primary underline underline-offset-4 hover:text-primary/80">
            win rate
          </Link>
          , net P&L, number of trades, and average{' '}
          <Link to="/glossary#risk-reward-ratio" className="text-primary underline underline-offset-4 hover:text-primary/80">
            risk-reward ratio
          </Link>
          . Compare these to your trailing averages. Are you improving, declining, or flat? A week
          with many more trades than usual needs an explanation before anything else.
        </li>
        <li>
          <strong className="text-foreground">Review your biggest loss.</strong> Pull up the single
          worst trade of the week. Read your notes and look at the screenshot. Was the loss due to
          a bad setup, poor execution, or an external event? Could you have avoided it? Check the
          size too. A loss bigger than the amount you planned to risk points to a stop or sizing
          problem, even when the setup was valid. If the answer is "I followed my plan and the
          trade did not work," move on. A loss like that is a normal cost of trading the plan.
        </li>
        <li>
          <strong className="text-foreground">Review your biggest win.</strong> Same process, but
          look for what you did right. Was this a well-executed setup or a lucky entry? Did you
          manage the trade correctly or did you get bailed out by a news spike? The aim is to
          separate skill from luck, because only the skill can be repeated.
        </li>
        <li>
          <strong className="text-foreground">Count broken rules.</strong> If you track{' '}
          <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">
            trading rules
          </Link>{' '}
          in your journal, count how many times you broke them this week. Compare to last week.
          Breaking fewer rules is progress even when your P&L is flat. A week of losses taken inside
          your rules is a fair test of the strategy. A week of wins from broken rules tells you nothing
          about the strategy and makes the next break easier.
        </li>
        <li>
          <strong className="text-foreground">Look for recurring mistakes.</strong> Scan through the
          "mistakes" field across all of this week's entries. Does the same mistake appear more
          than once, such as a moved stop, a chased entry or an oversized position? A mistake that
          repeats is a habit. Write it down and set a specific rule against it for next week.
        </li>
        <li>
          <strong className="text-foreground">Set one focus for next week.</strong> Based on
          everything above, choose one thing to work on, and word it so you can check it later: "I
          will not trade after 2:00 PM" or "I will size every position at 1% risk maximum." You
          can hold to one change for a week and measure it in the next review. With a list of
          five, you will not know which change made the difference.
        </li>
      </ol>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        What patterns to look for
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        After a few months your journal holds enough trades to compare groups of them, which you
        cannot do while you are trading. Run these five comparisons first:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Time of day.</strong> Break your P&L down by the
          hour you entered, or by{' '}
          <Link to="/resources/forex-market-hours" className="text-primary underline underline-offset-4 hover:text-primary/80">
            forex session
          </Link>{' '}
          if you trade currencies. If your first hour is profitable and your last hour is not, you
          can test a rule to stop earlier.
        </li>
        <li>
          <strong className="text-foreground">Results by setup.</strong> Say you trade three
          setups. Over 50 trades, one has a 65% win rate and the others are below 45%. From memory
          you might rate all three about the same. Before you drop the weaker two, compare the
          average win with the average loss for each one, because a setup that wins less often
          can still make money (see{' '}
          <Link to="/blog/win-rate-vs-profit-factor" className="text-primary underline underline-offset-4 hover:text-primary/80">
            win rate vs profit factor
          </Link>
          ). Then give more size to the setup that works and reduce or drop the ones that do not.
        </li>
        <li>
          <strong className="text-foreground">Emotional state.</strong> If you tag trades with how
          you felt at entry ("anxious", "frustrated", "calm", "focused"), compare the groups. When
          the anxious and frustrated trades do worse than the calm ones in your own numbers, you
          have a reason to step away when you notice the feeling.
        </li>
        <li>
          <strong className="text-foreground">Day of the week.</strong> Compare results by
          weekday. Overtrading on Mondays after a weekend of waiting, or squaring positions early
          on Fridays to be flat for the weekend, shows up here once you have a couple of months
          of trades.
        </li>
        <li>
          <strong className="text-foreground">Winning and losing streaks.</strong> Pick out the
          trades you took straight after three wins in a row, and those after three losses in a
          row. Check whether your size went up after the wins, or whether you forced trades or
          skipped valid setups after the losses, and compare those trades with the rest.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Monthly vs weekly reviews
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The weekly review is for small corrections: specific mistakes, rule adherence, and
        short-term patterns. The monthly review is about the strategy itself. At the end of each
        month, step back and ask bigger questions.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>Is my overall{' '}
          <Link to="/glossary/profit-factor" className="text-primary underline underline-offset-4 hover:text-primary/80">
            profit factor
          </Link>{' '}
          improving, declining, or flat month over month?
        </li>
        <li>Am I sticking to the focus areas I set in my weekly reviews?</li>
        <li>Are there strategies I should add, modify, or drop entirely?</li>
        <li>How does my current{' '}
          <Link to="/glossary#drawdown" className="text-primary underline underline-offset-4 hover:text-primary/80">
            drawdown
          </Link>{' '}
          compare to my maximum acceptable drawdown?
        </li>
        <li>Am I on track for my quarterly and annual goals?</li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A monthly review uses the same data as the weekly ones and asks different questions. A
        month also gives a larger sample to answer them with. Fifty trades is a decent sample and
        two hundred is a strong one. Decisions about the strategy belong here. Do not make a major
        change because of a single bad week.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Building the habit</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The review stops happening when it has no fixed time. Block a slot in your calendar and
        keep it as you would a meeting with someone else. Sunday evening is a good default, because
        the week's trades are complete and you start the next week with your focus already chosen.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Set a timer for 30 minutes. Open your journal, run through the six-step checklist, and
        write down your one focus for next week. When the timer goes off, stop. You do not need to
        go through every trade in detail. A rough review done every week is worth more than a
        thorough one done once and then abandoned.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you use{' '}
        <Link to="/blog/getting-started-tradequt" className="text-primary underline underline-offset-4 hover:text-primary/80">
          TradeQut
        </Link>
        , the analytics dashboard calculates most of these metrics automatically: win rate by
        strategy, P&L by time of day, broken rule counts, and streak analysis. Your weekly review
        then starts from the numbers instead of from building them in a spreadsheet. TradeQut also
        writes a weekly AI report from your own trades, a review with one rule to work on. It
        describes trades you have already taken and never recommends new ones.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-6">
        In a week when you cannot do all six steps, do the fourth and the sixth: count the broken
        rules and set one focus. That takes a few minutes and keeps the routine going until the
        next full review.
      </p>
    </>
  );
}
