import { Link } from 'react-router-dom';

export default function MistakesNewTradersMake() {
  return (
    <>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The mistakes that cost new traders most are habits, and a habit is hard to see from the
        inside because each instance looks like a one-off. A trading journal puts the instances
        side by side, with the time each one happened and what it cost. For each of the five
        mistakes below, this article says what to record and what to look for in the record.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The 5 costly mistakes</h2>

      <h3 className="text-base font-semibold text-foreground mt-6 mb-3">1. Revenge trading</h3>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Revenge trading is going straight back into the market after a loss to "win it back." The
        trader abandons their strategy, increases position size, or trades a setup they would
        normally skip, because the loss feels like something that has to be repaired at once.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        It feeds itself. The impulsive re-entry is a worse trade than a planned one, so it tends
        to lose more, and the larger loss strengthens the urge to trade again. A single bad trade
        can turn into a day that wipes out a week of gains.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">How journaling fixes it:</strong> Log every trade
        with its entry time and a tag for your emotional state. Revenge trades then stand out in
        the record: entries marked "frustrated" or "angry", opened minutes after a loss and often
        larger than usual. Add up what those entries cost and a rule becomes easy to justify, for
        example: close the platform for 30 minutes after any loss that leaves you angry. The{' '}
        <Link to="/case-studies/revenge-trading-to-discipline" className="text-primary underline underline-offset-4 hover:text-primary/80">
          cooling-off rule scenario
        </Link>{' '}
        works through that check with hypothetical data.
      </p>

      <h3 className="text-base font-semibold text-foreground mt-6 mb-3">2. Overtrading</h3>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Overtrading means taking more trades than your strategy justifies. Sitting in front of
        charts all day creates pressure to "do something," even when the market is not presenting
        valid setups. The extra trades are lower quality, and they dilute or reverse the gains
        from the good ones.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">How journaling fixes it:</strong> Your journal shows
        how many trades you take per day and the{' '}
        <Link to="/glossary/win-rate" className="text-primary underline underline-offset-4 hover:text-primary/80">
          win rate
        </Link>{' '}
        of those trades. Number each day's trades in the order you took them and compare the
        groups. If your first three trades of the day are profitable on average while trades four
        through ten are net negative, you have found your daily trade limit, and a limit set from
        your own numbers is easy to keep and easy to check.
      </p>

      <h3 className="text-base font-semibold text-foreground mt-6 mb-3">
        3. Trading without a plan
      </h3>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Many new traders enter positions with no entry criteria, stop loss, or profit target
        decided in advance. They buy because a pair or a stock "looks like it is going up" or sell
        because they feel the market is "too high." Every decision is then improvised with money
        already at risk, which is when judgment is at its worst.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">How journaling fixes it:</strong> A template with a
        mandatory "setup/strategy" field makes you name the reason for every trade before or
        immediately after entry. If you cannot fill in the strategy field, you did not have a plan.
        After a few weeks, compare the "no strategy" entries with the planned trades. If they have
        done worse, that comparison is your reason to{' '}
        <Link to="/blog/build-trading-plan" className="text-primary underline underline-offset-4 hover:text-primary/80">
          build a formal trading plan
        </Link>
        .
      </p>

      <h3 className="text-base font-semibold text-foreground mt-6 mb-3">
        4. Ignoring risk management
      </h3>
      <p className="text-muted-foreground leading-relaxed mb-4">
        New traders tend to study entries and neglect risk. They trade without stop losses, and
        they size positions by how much money they want to make instead of how much they can
        afford to lose. Risk 10% of the account on every trade and three consecutive losses take
        more than a quarter of it, which then needs a gain of over a third to win back.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">How journaling fixes it:</strong> Record position
        size, stop loss level, and the money at risk on every trade (a{' '}
        <Link to="/resources/position-size" className="text-primary underline underline-offset-4 hover:text-primary/80">
          position size calculator
        </Link>{' '}
        gives the size for a fixed risk). Your journal can then work out your average{' '}
        <Link
          to="/glossary#risk-reward-ratio"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          risk-reward ratio
        </Link>{' '}
        and your average win against your average loss. If the average loss turns out to be three
        times the average win, you need to win three trades in four just to break even.
      </p>

      <h3 className="text-base font-semibold text-foreground mt-6 mb-3">
        5. Never reviewing your trades
      </h3>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Some traders log every trade and never look at the log again. That is like having a
        medical test and never reading the results. The record exists and changes nothing about
        how you trade.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <strong className="text-foreground">How journaling fixes it:</strong> More logging will
        not help here. What helps is a{' '}
        <Link to="/blog/how-to-review-trades" className="text-primary underline underline-offset-4 hover:text-primary/80">
          weekly review routine
        </Link>
        . Set aside 20 to 30 minutes every Sunday. Pull up your journal entries for the week. Look
        for recurring mistakes, strategies that worked, and emotional patterns. Write down one
        specific thing to improve next week.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">The common thread</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        All five mistakes come from deciding in the moment with nothing to check the decision
        against. Revenge trading follows anger and overtrading follows boredom or greed. Trading
        with no plan, no risk limit or no review leaves no standard to compare a trade with.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A trading journal supplies that standard, and it is hard to argue with your own numbers.
        If your journal shows a 23% win rate on afternoon trades over a reasonable number of
        trades, you can stop trading in the afternoon, trade smaller there, or find out what is
        different about those hours. Carrying on unchanged is the one option the numbers rule out.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        You do not need a better strategy to start on any of this. Start with the{' '}
        <Link
          to="/blog/trading-journal-template"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          trading journal template
        </Link>{' '}
        so that every trade is logged the same way, and commit to reviewing your data weekly. The
        first mistake to work on is whichever of the five has cost you the most in your own record.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-6">
        Fix one at a time. Write a rule against it, count how often you break the rule each week,
        and move to the next mistake when that count stays near zero.
      </p>
    </>
  );
}
