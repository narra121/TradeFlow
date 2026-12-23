import { A, H2, P, ScenarioNote, SignupCta, Table, UL } from '../components/ArticleParts';

export default function RevengeTradingToDiscipline() {
  return (
    <>
      <ScenarioNote>
        <strong>Illustrative scenario.</strong> The trader and all numbers are hypothetical example data. This is not a
        real customer and not a performance claim; it shows how a journal can surface a behaviour.
      </ScenarioNote>

      <H2>The question</H2>
      <P>
        A swing trader suspects that some trades are taken to win back a loss and not because a setup appeared. The
        question for the journal: <em>how many of my trades follow a loss within minutes, and how do they end?</em>
      </P>

      <H2>The method</H2>
      <UL>
        <li>Add an emotion tag to every trade (calm, anxious, frustrated, bored) at the time of entry, not afterwards.</li>
        <li>Mark a trade as <em>after-loss</em> when it is entered within a set time of a losing exit.</li>
        <li>Compare the after-loss group with the rest: count, average size, average R.</li>
      </UL>

      <H2>What to record</H2>
      <UL>
        <li>
          Entry and exit times to the minute, from the broker&apos;s file. The after-loss flag is worked out from them,
          so it does not depend on how you remember the day.
        </li>
        <li>
          The window for the flag, chosen before you look at results. This example uses half an hour. Crypto trades
          around the clock, so there is no session close to reset it.
        </li>
        <li>
          Your normal risk per trade, so that &ldquo;larger than normal&rdquo; has a meaning. The{' '}
          <A to="/resources/position-size">position size calculator</A> turns a fixed risk into a size.
        </li>
        <li>
          The stop on every trade, so that each result is an <A to="/glossary/r-multiple">R-multiple</A>.
        </li>
      </UL>

      <H2>Example data</H2>
      <Table
        caption="Hypothetical example data"
        head={['Group', 'Trades', 'Average size vs normal', 'Average R']}
        rows={[
          ['Not after a loss', '84', '1.0x', '+0.2'],
          ['After a loss, under 30 min', '21', '1.7x', '−0.6'],
        ]}
      />
      <P>
        In this made-up sample the after-loss trades are larger and worse. Multiply trades by average R to see what each
        group added: the other trades made +16.8R and the after-loss trades lost 12.6R, so counted in R the sample is
        still ahead, at +4.2R.
      </P>
      <P>
        Counted in money it is behind. R measures each trade against its own risk, and at 1.7 times the normal size with
        the usual stop, the after-loss trades risked 1.7 times the normal amount. In units of the normal risk their loss
        is about 21.4 (12.6 × 1.7), which leaves the account about 4.6 down. Average R alone hides this, which is why
        the table has a size column.
      </P>
      <P>
        Check two more things before writing a rule. First, see whether the emotion tags agree with the flag: after-loss
        trades tagged &ldquo;frustrated&rdquo; fit the suspicion, and ones tagged &ldquo;calm&rdquo; may be valid setups
        that happened to follow a loss. Second, open the trades one by one, because the group is small. If two or three
        large losses supply most of the total, the finding is about a few bad days.
      </P>

      <H2>Turning it into a rule</H2>
      <P>
        A common response is a cooling-off rule: after a losing trade, no new entry for a fixed time (here the same half
        hour as the flag), and no size increase for the rest of the day. On the example numbers, in units of the normal
        risk, the size limit alone would have left the sample at +4.2 instead of about 4.6 down. The wait removes the
        after-loss trades altogether and leaves +16.8, but that figure flatters the rule, because some of those trades
        would still have been taken once the half hour was up. The rule is easy to check, because the times and sizes are
        already in the journal.
      </P>

      <H2>Checking the rule later</H2>
      <P>
        Build the same table from the next sample and count how often the rule was broken: entries inside the window, and
        entries above normal size after a loss.
      </P>
      <UL>
        <li>
          If the after-loss row has shrunk and its size is back to normal, the rule is being kept. Compare its average R
          with the other row.
        </li>
        <li>
          If the breaks continue at the old rate, the rule is not stopping you in the moment. Make it mechanical, for
          example by closing the platform after a loss.
        </li>
        <li>
          If the rule is kept and trades taken after the wait still do worse, waiting is not enough. Test a stricter
          rule, such as no more trades that day.
        </li>
      </UL>
      <P>
        Track the number of broken rules each week beside the P&amp;L. The count can fall in a week when profit does not,
        and it measures what the rule was written to change. TradeQut&apos;s Analytics totals what each behaviour and
        each broken rule cost.
      </P>
      <P>
        Related: <A to="/blog/trading-psychology-managing-emotions">managing emotions</A>,{' '}
        <A to="/blog/why-trading-rules-matter">why rules matter</A> and{' '}
        <A to="/blog/mistakes-new-traders-make">five mistakes new traders make</A>.
      </P>

      <SignupCta />
    </>
  );
}
