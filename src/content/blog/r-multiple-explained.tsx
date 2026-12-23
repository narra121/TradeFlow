import { A, Callout, Disclaimer, H2, H3, OL, P, Table, UL } from '../components/ArticleParts';

export default function RMultipleExplained() {
  return (
    <>
      <H2>The definition</H2>
      <P>
        <strong>1R is the amount you lose if your stop is hit</strong>: the distance from entry to stop times your
        position size. It is fixed when you enter, before the trade has a result. A trade&apos;s R multiple is its result
        divided by that planned risk, and the size cancels out, so prices alone are enough:
      </P>
      <div className="mb-6 rounded-lg border border-border bg-card p-4 text-center font-mono text-foreground">
        R multiple = (exit price − entry price) ÷ (entry price − stop price) for a long trade
      </div>
      <P>
        For a short trade both differences are reversed: (entry price − exit price) ÷ (stop price − entry price). Using R
        makes trades comparable. A ₹500 win on a ₹250 risk and a $50 win on a $25 risk are both +2R, whatever the
        market or the currency.
      </P>

      <H2>Worked example</H2>
      <P>
        Hypothetical long trade on EURUSD: entry 1.0850, stop 1.0830, exit 1.0884. Risk per unit is 1.0850 − 1.0830 =
        0.0020. The result per unit is 1.0884 − 1.0850 = 0.0034. R = 0.0034 ÷ 0.0020 = <strong>+1.7R</strong>.
      </P>
      <Table
        caption="Hypothetical results in R"
        head={['Trade', 'Result', 'R']}
        rows={[
          ['1', 'Stopped out', '−1.0R'],
          ['2', 'Exit at 1.7 times the risk', '+1.7R'],
          ['3', 'Moved the stop and exited early', '+0.3R'],
          ['4', 'Held past the stop', '−2.4R'],
        ]}
      />
      <P>
        Look at trade 4. A loss bigger than 1R means the stop plan was not followed, or price gapped through the stop. R
        shows that even when the money amount looks small.
      </P>

      <H2>Step by step: R for a small trade log</H2>
      <P>Four hypothetical trades in different markets. For each, take the initial stop (the one set at entry), then:</P>
      <OL>
        <li>Risk per unit = entry − stop for a long, stop − entry for a short.</li>
        <li>Result per unit = exit − entry for a long, entry − exit for a short.</li>
        <li>R = result per unit ÷ risk per unit.</li>
      </OL>
      <Table
        caption="Four hypothetical trades, R from prices"
        head={['Trade', 'Entry', 'Stop', 'Exit', 'Risk per unit', 'Result per unit', 'R']}
        rows={[
          ['GBPUSD long', '1.2700', '1.2675', '1.2760', '0.0025', '+0.0060', '+2.4R'],
          ['USDJPY short', '156.40', '156.80', '156.60', '0.40', '−0.20', '−0.5R'],
          ['Indian stock long (₹)', '820', '800', '798', '20', '−22', '−1.1R'],
          ['NIFTY futures short', '24,500', '24,580', '24,340', '80', '+160', '+2.0R'],
        ]}
      />
      <P>
        The four trades add up to +2.8R, an average of +0.7R per trade. On the USDJPY short, price rose against the
        position from 156.40 to 156.60, so the result per unit is negative. The stock lost 1.1R because price gapped
        through the ₹800 stop and the exit filled at ₹798.
      </P>

      <H3>Common mistakes</H3>
      <UL>
        <li>
          Measuring risk from a stop you moved after entry. Had the stock&apos;s stop been widened to ₹790, dividing by the
          new ₹30 gives −22 ÷ 30 = −0.73R and hides the broken rule.
        </li>
        <li>
          Adding up the R of partial exits. If the GBPUSD exit at 1.2760 was really two equal halves, one at 1.2730 (+1.2R)
          and one at 1.2790 (+3.6R), the trade is still +2.4R, the size-weighted average, not 1.2 + 3.6 = 4.8R.
        </li>
        <li>
          Reading pips or points as R. The GBPUSD trade made 60 pips on a 25-pip stop, so it is +2.4R; the same 60 pips on
          a 50-pip stop would be +1.2R.
        </li>
      </UL>

      <H3>Check your own numbers</H3>
      <P>
        A trade that exits exactly at its initial stop is −1.0R on prices; anything below about −1.1R needs a reason, such
        as a gap or a late exit. When 1R was the same money on every trade, the sum of the R values times 1R should come
        close to the P&amp;L before fees. TradeQut&apos;s MetaTrader import brings in each closed trade with its prices, stop
        and target, and TradeQut reports expectancy in R from your own trades. If you moved a stop during a trade, make sure
        the journal holds the initial one. The <A to="/glossary/r-multiple">R-multiple glossary page</A> works through a
        short trade with charges and has a calculator for single trades.
      </P>

      <H2>What to do with it</H2>
      <UL>
        <li>Record the planned stop before entry; without it you cannot compute R honestly afterwards.</li>
        <li>
          Average the R of all trades to get <A to="/glossary/expectancy">expectancy</A>; see{' '}
          <A to="/blog/trading-expectancy-formula">the expectancy formula</A>, or enter your averages in the{' '}
          <A to="/resources/expectancy-calculator">expectancy calculator</A> in R mode.
        </li>
        <li>Look at the worst R values first: they show where rules were broken.</li>
        <li>Use R to size trades consistently; see <A to="/blog/position-sizing-fixed-risk">fixed-risk position sizing</A>.</li>
      </UL>
      <Callout title="Fees and slippage">
        Compute R from net P&amp;L (after fees) and from the actual fills, not the planned prices, if you want the number
        you really earned.
      </Callout>
      <Disclaimer />
    </>
  );
}
