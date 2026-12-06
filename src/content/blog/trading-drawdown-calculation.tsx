import { A, Callout, Disclaimer, H2, H3, OL, P, Table, UL } from '../components/ArticleParts';

export default function TradingDrawdownCalculation() {
  return (
    <>
      <H2>The calculation</H2>
      <P>
        To calculate drawdown, take the highest equity the account has reached (the peak, which is often above the
        starting balance), subtract the current equity, and divide the fall by the peak.
      </P>
      <div className="mb-6 rounded-lg border border-border bg-card p-4 text-center font-mono text-foreground">
        Drawdown % = (peak equity − current equity) ÷ peak equity
      </div>
      <P>
        Hypothetical: equity peaks at 1,10,000 and falls to 99,000. Drawdown = (110,000 − 99,000) ÷ 110,000 = 10%.
        <strong> Maximum drawdown</strong> is the largest such fall over the whole period you measure. A drawdown ends only
        when equity passes the old peak. Until then, every new low deepens the same drawdown.
      </P>

      <H2>Why recovery is harder than the fall</H2>
      <P>After a fall you need a larger gain on the lower balance to get back to the peak: gain needed = 1 ÷ (1 − drawdown) − 1.</P>
      <Table
        caption="Gain needed to recover"
        head={['Drawdown', 'Gain needed']}
        rows={[
          ['10%', '11.1%'],
          ['20%', '25.0%'],
          ['30%', '42.9%'],
          ['50%', '100%'],
        ]}
      />

      <H2>Step by step: maximum drawdown from a trade list</H2>
      <P>
        Hypothetical: an account starts at $10,000, has no deposits or withdrawals and closes eight trades. Go down the
        trades in order:
      </P>
      <OL>
        <li>Add each result to the previous equity.</li>
        <li>Keep the peak: the highest equity so far, including the current row.</li>
        <li>Drawdown = peak − equity; divide it by the peak for the percentage.</li>
        <li>The largest percentage in the column is the maximum drawdown.</li>
      </OL>
      <Table
        caption="Eight hypothetical closed trades from $10,000"
        head={['Trade', 'Result', 'Equity', 'Peak so far', 'Drawdown']}
        rows={[
          ['1', '+$400', '$10,400', '$10,400', '0'],
          ['2', '−$250', '$10,150', '$10,400', '$250 (2.4%)'],
          ['3', '+$600', '$10,750', '$10,750', '0'],
          ['4', '−$300', '$10,450', '$10,750', '$300 (2.8%)'],
          ['5', '−$500', '$9,950', '$10,750', '$800 (7.4%)'],
          ['6', '−$350', '$9,600', '$10,750', '$1,150 (10.7%)'],
          ['7', '+$700', '$10,300', '$10,750', '$450 (4.2%)'],
          ['8', '+$800', '$11,100', '$11,100', '0'],
        ]}
      />
      <P>
        Maximum drawdown is 1,150 ÷ 10,750 = 10.7%, from the peak after trade 3 to the low after trade 6, and it ended
        only when trade 8 set a new peak. Climbing back from $9,600 to $10,750 took a gain of 1,150 ÷ 9,600 = 12.0%, which
        matches 1 ÷ (1 − 0.107) − 1 from the recovery formula above.
      </P>

      <H3>Common mistakes</H3>
      <UL>
        <li>
          Quoting a percentage without its base. Divided by the $10,000 starting balance, the same fall is 1,150 ÷ 10,000 =
          11.5%. Some tools and some prop-firm rules use the starting balance, so say which base a figure uses before you
          compare it with another; the <A to="/glossary/maximum-drawdown">maximum drawdown page</A> works one series both
          ways.
        </li>
        <li>
          Counting a withdrawal as a loss. Take $1,000 out after trade 8 and equity drops to $10,100, which reads as a 9.0%
          drawdown although no trade lost money. Remove deposits and withdrawals from the series first.
        </li>
        <li>
          Adding up the losing trades. Here 300 + 500 + 350 = 1,150 matches only because no win came between those losses;
          when a smaller win sits inside a losing run, the sum overstates the fall.
        </li>
      </UL>

      <H3>Check your own numbers</H3>
      <P>
        The peak column never falls, the drawdown is zero on every new peak and never negative, and the last equity equals
        the start plus the sum of the results ($10,000 + $1,100 = $11,100 here). If the last line does not match the
        account statement, a trade or a charge is missing. A journal gives you that results column without retyping:
        TradeQut imports MetaTrader and broker trade files and computes net P&amp;L after charges. A past maximum drawdown
        is the worst that has happened so far; the <A to="/resources/equity-curve-simulator">equity curve simulator</A>{' '}
        shows how deep drawdowns get across many simulated runs of a win rate and payoff.
      </P>

      <H2>Balance or equity, and why firms differ</H2>
      <UL>
        <li>Equity includes open positions; balance does not. A drawdown measured on equity can be deeper than on balance.</li>
        <li>
          Funded-account rules define their own daily and overall limits, including the reference point and the time zone
          that resets the day. Use your firm&apos;s current rules, not a general formula; the{' '}
          <A to="/resources/prop-firm-drawdown-calculator">prop firm drawdown calculator</A> takes them as inputs.
        </li>
        <li>Journals usually compute drawdown from closed-trade equity; open-position swings are not in the history.</li>
        <li>
          Open futures add a wrinkle: a broker&apos;s ledger can record a daily mark-to-market entry while the position is
          open, which is not the realised P&amp;L booked at exit; see{' '}
          <A to="/blog/mtm-vs-realised-pnl-futures-options">MTM vs realised P&amp;L in futures and options</A>.
        </li>
      </UL>

      <H2>How to use it in a journal</H2>
      <P>
        Plot the equity curve, mark the peak and the low, and read the trades in between: which setups, hours and rule
        breaks sit inside the worst stretch? Set a rule for what you do at a given drawdown (for example, halve size until
        a new peak) before you need it. More in <A to="/blog/track-reduce-drawdown">tracking and reducing drawdown</A>; the
        formula with a calculator is on the <A to="/glossary/maximum-drawdown">maximum drawdown</A> page.
      </P>
      <Callout title="Depth and duration">
        Two accounts can have the same maximum drawdown with very different recovery times. Look at how long the drawdown
        lasted as well as how deep it was.
      </Callout>
      <Disclaimer />
    </>
  );
}
