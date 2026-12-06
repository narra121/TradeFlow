import { A, H2, P, ScenarioNote, SignupCta, Table, UL } from '../components/ArticleParts';

export default function DayTraderWinRate() {
  return (
    <>
      <ScenarioNote>
        <strong>Illustrative scenario.</strong> The trader, the trades and every number below are hypothetical example
        data. This is not a real customer and not a performance claim; it shows the method.
      </ScenarioNote>

      <H2>The question</H2>
      <P>
        A day trader of US stocks has a <A to="/glossary/win-rate">win rate</A> that looks fine on some days and awful on
        others, and cannot say why. The question for the journal: <em>does the time of day I enter change my results?</em>
      </P>

      <H2>The method</H2>
      <UL>
        <li>Log the entry time, the setup, a 1 to 5 setup-quality score and a one-line reason on every trade.</li>
        <li>After at least 100 trades, group the trades by entry window and compare win rate and average R in each.</li>
        <li>Look at the count in each window before the percentage: a window with 12 trades says little.</li>
      </UL>

      <H2>What to record</H2>
      <UL>
        <li>
          Take the entry time from the broker&apos;s fill, not from memory, and keep it in one time zone (Eastern Time
          here).
        </li>
        <li>
          Give the setup-quality score before the entry. Scored afterwards, winners drift up the scale and losers down.
        </li>
        <li>
          Record the stop, so that each result can be written as an <A to="/glossary/r-multiple">R-multiple</A>: the
          result divided by the money risked. In dollars, a window where you happened to trade larger looks more
          important than it is.
        </li>
      </UL>

      <H2>Example data</H2>
      <P>
        Fix the windows before you look at any results. Three are enough here: split by the hour, most rows would hold
        too few trades to say anything.
      </P>
      <Table
        caption="Hypothetical example data"
        head={['Entry window (ET)', 'Trades', 'Win rate', 'Average R']}
        rows={[
          ['9:30 to 11:30', '58', '55%', '+0.4'],
          ['11:30 to 14:00', '49', '30%', '−0.3'],
          ['14:00 to 16:00', '40', '48%', '+0.2'],
        ]}
      />
      <P>
        Read the Trades column first. In the midday row one trade moves the win rate by about 2 points, so the 25-point
        gap between the morning and midday is more than a couple of lucky fills.
      </P>
      <P>
        Then multiply trades by average R to see what each window added: +23.2R in the morning, −14.7R at midday and
        +8.0R in the afternoon, +16.5R in all. In this made-up sample the midday trades gave back more than the afternoon
        made.
      </P>
      <P>
        The journal notes from the midday trades repeat the same phrases (&ldquo;bored&rdquo;, &ldquo;one more&rdquo;),
        which suggests trades taken to have something to do. The setup-quality scores can test that. If the midday trades
        were scored lower before entry, the trader was taking weaker setups, and a rule tied to the clock is a reasonable
        fix. If they were scored as high as the morning trades, the same setups may work less well in a quiet market, and
        that calls for a different rule.
      </P>

      <H2>Turning it into a rule</H2>
      <P>
        A finding only helps if it becomes a rule the journal can check, for example &ldquo;no new entries between 11:30
        and 14:00&rdquo;. The entry time alone decides whether that rule was kept. A trader who does not want to stop
        completely might write &ldquo;half size in that window&rdquo; instead. Write one rule: with two changes at once
        you cannot tell which of them made the difference.
      </P>
      <P>
        Before adopting it, work out what the rule would have removed. On the example numbers it takes out the whole
        midday row, leaving 98 trades and +31.2R. That figure flatters the rule, because dropping the worst of three
        windows after the fact always improves the total. TradeQut&apos;s what-if replay does this kind of sum on your own
        trades: it replays a period without the trades a rule would have blocked.
      </P>

      <H2>Checking the rule later</H2>
      <P>
        Keep logging the same fields, and record every midday entry as a broken rule, with its result. Review the rule
        after another 100 trades, because a pattern in one sample can disappear in the next:
      </P>
      <UL>
        <li>Add up the R of the broken-rule trades. That total is what breaking the rule cost, or made.</li>
        <li>
          Build the same table from the new trades only. Merged with the first sample, the old numbers would decide the
          result.
        </li>
      </UL>
      <P>
        If the morning and afternoon rows held up and the few midday trades still lost, keep the rule. If the midday
        trades you did take were fine, or the other windows got worse, the first table may have been chance. A window you
        no longer trade produces nothing to measure, so to test it again, trade it at reduced size for a set number of
        trades. See{' '}
        <A to="/blog/trading-metrics-that-matter">the metrics that matter</A> and{' '}
        <A to="/blog/why-trading-rules-matter">why rules matter</A>.
      </P>

      <SignupCta />
    </>
  );
}
