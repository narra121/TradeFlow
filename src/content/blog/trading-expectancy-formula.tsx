import { A, Callout, Disclaimer, H2, H3, OL, P, Table, UL } from '../components/ArticleParts';

export default function TradingExpectancyFormula() {
  return (
    <>
      <H2>The formula</H2>
      <P>
        A positive expectancy means the strategy makes money over many trades and a negative one means it loses, however
        the last few trades went. In R multiples (see <A to="/blog/r-multiple-explained">R explained</A>), expectancy is:
      </P>
      <div className="mb-6 rounded-lg border border-border bg-card p-4 text-center font-mono text-foreground">
        Expectancy = (win rate × average win in R) − (loss rate × average loss in R)
      </div>
      <P>
        You get the same number by averaging the R of every trade, which is how a journal computes it. The formula above
        shows what drives it. To run your own numbers, with charges and the break-even win rate, use the{' '}
        <A to="/resources/expectancy-calculator">expectancy calculator</A>.
      </P>

      <H2>Worked examples</H2>
      <Table
        caption="Hypothetical numbers"
        head={['Win rate', 'Average win', 'Average loss', 'Expectancy per trade']}
        rows={[
          ['40%', '2.0R', '1.0R', '0.4 × 2.0 − 0.6 × 1.0 = +0.2R'],
          ['50%', '1.0R', '1.0R', '0.5 × 1.0 − 0.5 × 1.0 = 0.0R'],
          ['35%', '3.0R', '1.0R', '0.35 × 3.0 − 0.65 × 1.0 = +0.4R'],
        ]}
      />
      <P>
        A 35% win rate with 3R winners beats a 50% win rate with 1R winners, so a win rate on its own cannot tell you which
        strategy makes more money. <A to="/blog/win-rate-vs-profit-factor">Win rate vs profit factor</A> compares the two
        measures.
      </P>

      <H2>How to calculate expectancy from your trades, step by step</H2>
      <P>
        Take the closed trades of one setup, each result in R after fees. The ten hypothetical trades below only show the
        arithmetic: ten trades are far too few to judge a setup, as the sample-size note further down explains.
      </P>
      <Table
        caption="Ten hypothetical trades, results in R after fees"
        head={['Trade', 'Result', 'Running total']}
        rows={[
          ['1', '+2.0R', '+2.0R'],
          ['2', '−1.0R', '+1.0R'],
          ['3', '−1.2R', '−0.2R'],
          ['4', '+1.5R', '+1.3R'],
          ['5', '−1.0R', '+0.3R'],
          ['6', '+3.0R', '+3.3R'],
          ['7', '−0.8R', '+2.5R'],
          ['8', '−1.0R', '+1.5R'],
          ['9', '+2.5R', '+4.0R'],
          ['10', '−1.0R', '+3.0R'],
        ]}
      />
      <OL>
        <li>Count the outcomes: 4 wins and 6 losses, so the win rate is 40% and the loss rate 60%.</li>
        <li>Average win: (2.0 + 1.5 + 3.0 + 2.5) ÷ 4 = 9.0 ÷ 4 = 2.25R.</li>
        <li>Average loss, written as a positive number: (1.0 + 1.2 + 1.0 + 0.8 + 1.0 + 1.0) ÷ 6 = 6.0 ÷ 6 = 1.0R.</li>
        <li>
          Expectancy = 0.4 × 2.25 − 0.6 × 1.0 = 0.9 − 0.6 = <strong>+0.3R</strong> per trade.
        </li>
        <li>Check by averaging: the running total ends at +3.0R, and 3.0 ÷ 10 = +0.3R.</li>
      </OL>
      <P>
        If each trade risked $100, the set made $300, or $30 per trade. Trade 3 lost more than its planned 1R through
        slippage past the stop, and trade 7 lost less because it was closed early; both enter the averages at their actual
        values.
      </P>

      <H3>Common mistakes</H3>
      <UL>
        <li>
          Typing the average loss as a negative number in a spreadsheet. The formula then adds it back: 0.4 × 2.25 − 0.6 ×
          (−1.0) = +1.5R, five times the real figure. The <A to="/resources/expectancy-calculator">expectancy calculator</A>{' '}
          ignores the minus sign; a spreadsheet formula does not.
        </li>
        <li>
          Logging round numbers instead of the fills. Recording each win above as +2R and each loss as −1R gives 0.4 × 2.0
          − 0.6 × 1.0 = +0.2R, a third less than the +0.3R these trades made.
        </li>
        <li>
          Taking the win rate from one set of trades and the averages from another, such as the win rate for the year and
          the average win for the last month. All three inputs must come from the same trades. The{' '}
          <A to="/glossary/win-rate">win rate page</A> shows how to count trades that closed at zero.
        </li>
      </UL>

      <H3>Check your own numbers</H3>
      <P>
        The two routes must agree: expectancy times the number of trades equals the sum of the R values (0.3 × 10 = 3.0R
        here). If they differ, a trade is missing from one count or sits in the wrong group. Wins plus losses, plus any
        trades closed at zero, must equal the total number of trades. A journal does this counting for you: TradeQut reports
        expectancy in R from the trades you import from your broker or enter by hand.
      </P>

      <H2>Using it responsibly</H2>
      <Callout title="Small samples lie">
        Expectancy from 20 trades can swing widely. Use at least 100 trades per setup before treating the number as a
        measure, and compute it for each setup separately. Past expectancy does not guarantee future results.
      </Callout>
      <P>
        Include fees in each trade&apos;s R, or a thin positive expectancy can turn negative. Compare the number month by
        month and look at which setups drag it down. The <A to="/glossary/expectancy">expectancy glossary page</A> has the
        short definition and a calculator.
      </P>
      <Disclaimer />
    </>
  );
}
