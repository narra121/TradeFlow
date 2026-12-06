import { A, Callout, H2, P, ScenarioNote, SignupCta, Table, UL } from '../components/ArticleParts';

export default function ForexSessionEdge() {
  return (
    <>
      <ScenarioNote>
        <strong>Illustrative scenario.</strong> The trader and all numbers are hypothetical example data. This is not a
        real customer and not a performance claim.
      </ScenarioNote>

      <H2>The question</H2>
      <P>
        A forex trader has a flat equity curve over several months. The question for the journal:{' '}
        <em>do my results differ by trading session, and is the difference large enough to trust?</em>
      </P>

      <H2>The method</H2>
      <UL>
        <li>Tag every trade with the session of entry (Asia, London, New York, overlap) using one fixed time zone.</li>
        <li>Compare trades, win rate and average R per session.</li>
        <li>Check the sample size before acting: a handful of trades can look like a pattern by chance.</li>
      </UL>

      <H2>What to record</H2>
      <UL>
        <li>
          The session at entry. A trade opened in London and closed in New York is a London trade, because the entry is
          the decision being tested.
        </li>
        <li>
          The entry time in one time zone. MetaTrader reports use the broker&apos;s server time, and the session hours
          move by an hour when London and New York change their clocks. The{' '}
          <A to="/resources/forex-market-hours">forex market hours</A> page shows the sessions for any date in your time
          zone.
        </li>
        <li>The pair and the setup, so that a session&apos;s result can be split further.</li>
        <li>
          The stop, so that each result is an <A to="/glossary/r-multiple">R-multiple</A> and a session where you traded
          larger does not dominate.
        </li>
      </UL>

      <H2>Example data</H2>
      <Table
        caption="Hypothetical example data"
        head={['Session', 'Trades', 'Win rate', 'Average R']}
        rows={[
          ['Asia', '31', '35%', '−0.3'],
          ['London', '64', '47%', '+0.1'],
          ['London / New York overlap', '37', '57%', '+0.4'],
          ['New York', '28', '39%', '−0.1'],
        ]}
      />
      <P>
        Multiply trades by average R to see what each session added. In this made-up sample the{' '}
        <A to="/resources/forex-market-hours/london-new-york-overlap">London and New York overlap</A> made +14.8R and
        London +6.4R, while Asia gave back 9.3R and New York 2.8R. The total is +9.1R over 160 trades, about +0.06R a
        trade. That explains the flat equity curve: two sessions are paying for the other two.
      </P>
      <P>
        Then read the Trades column. In the Asia row one trade is about 3 points of win rate, so the 22-point gap between
        Asia and the overlap is about seven trades going the other way.
      </P>
      <Callout title="Why this is not proof">
        With a few dozen trades per row, differences of this size can appear by chance. Treat a result as a hypothesis:
        trade the same way for another sample and see whether it repeats before changing size or hours.
      </Callout>
      <P>
        Before blaming the clock, split the weak session by pair and by setup. If most of the Asia trades are one pair or
        one setup, the session may only be standing in for it. Costs differ too. Spreads are usually wider when a
        pair&apos;s home markets are closed, so work out R from the result after costs.
      </P>

      <H2>Turning it into a rule</H2>
      <P>
        At this sample size the table is a reason to run a test. A rule a trader might write for the next sample is
        &ldquo;half size in the Asia session&rdquo;. It limits the damage if the pattern is real and still produces Asia
        trades to measure, which &ldquo;no entries in Asia&rdquo; would not. Keep the pairs, the setups and the risk per
        trade as they were. If they change at the same time, the next table cannot be compared with this one.
      </P>

      <H2>Checking the rule later</H2>
      <P>
        Tag the next sample the same way, about as many trades again, and build the table from those trades alone. Then
        put the two tables side by side.
      </P>
      <UL>
        <li>
          If Asia is weak again and the overlap strong again, the pattern has repeated in two separate samples. That is
          better evidence than one wider gap.
        </li>
        <li>If the order of the sessions has changed, the first table was probably chance. Drop the rule and keep tagging.</li>
        <li>Add up the R of any trades that broke the rule, to see what the exceptions cost.</li>
      </UL>
      <P>
        In TradeQut you tag the session on each trade, and Analytics shows results by pair, session, hour and weekday.
        See <A to="/blog/forex-trading-journal">what forex traders should track</A> and the{' '}
        <A to="/resources/pip-calculator">pip value calculator</A>.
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
