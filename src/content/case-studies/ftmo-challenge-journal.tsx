import { A, Callout, H2, P, ScenarioNote, SignupCta, Table, UL } from '../components/ArticleParts';

export default function FtmoChallengeJournal() {
  return (
    <>
      <ScenarioNote>
        <strong>Illustrative scenario.</strong> The trader and all numbers are hypothetical example data. This is not a
        real customer, not a performance claim, and not a statement of any firm&apos;s current rules.
      </ScenarioNote>

      <H2>The question</H2>
      <P>
        A forex trader attempting a prop-firm evaluation has to respect two limits at once: a maximum loss for one day
        and a maximum loss overall. The question for the journal: <em>how close to each limit am I, trade by trade?</em>
      </P>

      <Callout title="Rules differ by firm">
        Daily and overall loss limits, how they are measured (balance or equity, which time zone resets the day) and any
        minimum-days or consistency rules differ between firms and change over time. Copy the numbers from your own
        firm&apos;s current rules page into your journal; do not rely on an article.
      </Callout>

      <H2>The method</H2>
      <UL>
        <li>Create one account in the journal for the evaluation, with its starting balance.</li>
        <li>Enter the firm&apos;s daily and overall limits as rules, using the firm&apos;s own definition.</li>
        <li>Before each trade, compute the money at risk and compare it with the room left to each limit.</li>
        <li>At the end of the day, log whether any limit came within, say, 30% of being hit.</li>
      </UL>

      <H2>What to record</H2>
      <UL>
        <li>
          From the firm&apos;s rules page, with the date you read it: both limits in money, whether each is measured on
          balance or equity, when the firm&apos;s day resets, and whether the overall limit is fixed or trailing.
        </li>
        <li>
          On each trade: the money lost if the stop is hit, written down before entry beside the room left to each limit.
          The <A to="/resources/prop-firm-drawdown-calculator">prop firm drawdown calculator</A> gives the room left today
          and the lot size that fits at your stop.
        </li>
        <li>
          On each day: the worst open loss, noted by hand. If the firm measures on equity, a trade that was deep in loss
          and closed near flat used room that a list of closed trades does not show.
        </li>
      </UL>

      <H2>Example data</H2>
      <Table
        caption="Hypothetical example data, 100,000 account"
        head={['Day', 'Result', 'Room left to daily limit', 'Room left to overall limit']}
        rows={[
          ['Mon', '−0.6%', 'wide', 'wide'],
          ['Tue', '−2.1%', 'narrow', 'medium'],
          ['Wed', '+0.9%', 'wide', 'medium'],
        ]}
      />
      <P>
        To put numbers on the labels, take a daily loss limit of 2,500 on the 100,000 account. The figure is made up for
        this example and comes from no firm&apos;s rules page. Tuesday&apos;s −2.1% is a loss of 2,100, which leaves 400,
        or 16% of the daily limit. That is inside the near-miss line set in the method, so Tuesday goes on the list. The
        overall column works the same way.
      </P>
      <P>
        The near-miss list is the useful output of this log. A day that came close to a limit is a signal to shrink size
        or stop earlier, which you can write as a rule. One oversized position and four ordinary losses in a row can
        produce the same Tuesday, and they call for different rules.
      </P>

      <H2>Turning it into a rule</H2>
      <P>
        For the oversized position, a rule a trader might write is &ldquo;no trade risks more than a third of the room
        left to the nearer limit&rdquo;. For the run of losses it is &ldquo;stop for the day once half the daily limit is
        used&rdquo;. Both can be checked from the log, because the risk and the room are written down before every entry.
      </P>
      <P>
        The journal checks the rule afterwards and does not enforce it. TradeQut does not connect to the firm, read live
        equity or warn you before a limit, so the firm&apos;s dashboard is the authority on a breach.
      </P>

      <H2>Checking the rule later</H2>
      <P>
        At the end of each week of the evaluation, count the near-miss days and the trades that broke the rule, and add up
        what those trades lost.
      </P>
      <UL>
        <li>
          Near misses on days the rule was kept mean the rule is too loose for your losing runs. Lower the risk per
          trade.
        </li>
        <li>
          Near misses only on days the rule was broken mean the sizing is fine and the rule is not being kept.
        </li>
      </UL>
      <P>
        One evaluation is a short sample, so a quiet week does not show that the rule works. More in{' '}
        <A to="/blog/prop-trading-challenges">prop trading challenges</A>,{' '}
        <A to="/blog/track-reduce-drawdown">tracking drawdown</A> and the{' '}
        <A to="/prop-firm-trading-journal">prop firm trading journal</A> page.
      </P>

      <P>
        If you trade from India: the Reserve Bank of India publishes an{' '}
        <A to="https://rbi.org.in/scripts/bs_viewcontent.aspx?Id=4235">Alert List</A> of entities that are not authorised
        to deal in forex under FEMA or to run a forex electronic trading platform. RBI says the list is not exhaustive,
        so an entity missing from it should not be assumed to be authorised. Check RBI&apos;s current list before you
        open an account with a broker or a prop firm. TradeQut recommends no firm or broker.
      </P>

      <SignupCta />
    </>
  );
}
