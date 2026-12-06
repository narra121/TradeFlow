import { A, Callout, Disclaimer, H2, H3, OL, P, Table, UL } from '../components/ArticleParts';

export default function PositionSizingFixedRisk() {
  return (
    <>
      <H2>The idea</H2>
      <P>
        Fixed-risk sizing decides the <em>money you are willing to lose</em> first, then works out the size that makes the
        stop equal to that amount. The loss per trade stays the same whatever the distance to the stop: a wide stop gets
        a small position and a tight stop a larger one.
      </P>
      <div className="mb-6 rounded-lg border border-border bg-card p-4 text-center font-mono text-foreground">
        Size = risk amount ÷ (distance to stop × value per unit of price)
      </div>

      <H2>Example: shares in India</H2>
      <P>
        Hypothetical: capital ₹5,00,000, risk 1% per trade = ₹5,000. Buy at ₹250 with a stop at ₹240: distance ₹10 per
        share. Size = 5,000 ÷ 10 = <strong>500 shares</strong>. If the stop is hit you lose about ₹5,000 plus charges and
        slippage.
      </P>

      <H2>Example: forex lots</H2>
      <P>
        Hypothetical: account $10,000, risk 1% = $100. EURUSD stop 20 pips away; on a standard lot one pip is worth about
        $10 for a USD account. Size = 100 ÷ (20 × 10) = <strong>0.5 lots</strong>. Pip values change with the pair and the
        account currency; use the <A to="/resources/position-size">position size calculator</A> or{' '}
        <A to="/resources/pip-calculator">pip value calculator</A>.
      </P>

      <H2>Step by step: one risk rule, four stops</H2>
      <P>
        Hypothetical: the same $10,000 account risking 1% ($100) per trade, a lot step of 0.01 and four trades with
        different stops. Work each trade in the same order:
      </P>
      <OL>
        <li>Measure the stop distance in pips from the entry to the stop you will actually use.</li>
        <li>
          Find the value of one pip on one standard lot in the account currency: $10 for pairs quoted in dollars, such as
          EURUSD and GBPUSD. For USDJPY it is 1,000 yen ÷ the exchange rate, so $6.25 at 160.00.
        </li>
        <li>Divide the risk amount by stop distance × pip value.</li>
        <li>Round down to the lot step.</li>
        <li>Multiply back: rounded size × stop × pip value is the loss at the stop, and it must not exceed $100.</li>
      </OL>
      <Table
        caption="Hypothetical: $10,000 account, 1% risk ($100) per trade"
        head={['Trade', 'Stop', 'Pip value per lot', 'Size before rounding', 'Rounded down', 'Loss at the stop']}
        rows={[
          ['EURUSD', '25 pips', '$10', '0.40 lots', '0.40 lots', '$100.00'],
          ['GBPUSD', '32 pips', '$10', '0.3125 lots', '0.31 lots', '$99.20'],
          ['USDJPY at 160.00', '40 pips', '$6.25', '0.40 lots', '0.40 lots', '$100.00'],
          ['EURUSD', '70 pips', '$10', 'about 0.143 lots', '0.14 lots', '$98.00'],
        ]}
      />
      <P>
        The 40-pip USDJPY stop takes the same 0.40 lots as the 25-pip EURUSD stop because a yen pip is worth less. The{' '}
        <A to="/resources/position-size">position size calculator</A> converts pip values at approximate reference rates,
        so check your broker&apos;s figure before a real order.
      </P>
      <P>
        F&amp;O works the same way, with whole lots as the step. Hypothetical: a ₹5,00,000 account risking ₹5,000, a futures
        contract with a lot size of 250 and a 25-point stop. One lot loses 25 × 250 = ₹6,250 at the stop, so the size
        before rounding is 0.8 lots and the rounded-down size is zero: the trade is skipped. Pulling the stop closer just to
        fit one lot means sizing from a stop you did not plan.
      </P>

      <H3>Common mistakes</H3>
      <UL>
        <li>
          Using $10 a pip for every pair. On USDJPY at 160.00 that gives 100 ÷ (40 × 10) = 0.25 lots, which loses only
          $62.50 at the stop; on a pair where a pip is worth more than $10, the same shortcut oversizes.
        </li>
        <li>
          Sizing from margin or leverage. Margin decides whether the broker lets you open the position, not how much you
          lose at the stop; the <A to="/resources/margin-calculator">margin calculator</A> answers that separate question.
        </li>
        <li>
          Using an old balance when the rule is a percentage. After a fall to $9,000, 1% is $90; sizing from the $10,000
          start keeps risking $100, about 1.1% of the account.
        </li>
      </UL>

      <H3>Check your own numbers</H3>
      <P>
        Step 5 is the check before entry. After the trades close, divide each stopped-out loss by the risk you planned.
        Results near −1R mean the sizing held; a run of −1.3R or worse points to a wrong pip value, slippage on tight stops
        or a moved stop (see <A to="/glossary/r-multiple">R multiple</A>). TradeQut&apos;s MetaTrader import brings in each
        closed trade with its lots, prices and stop, with commission and swap in the fees, so this check runs on your
        broker&apos;s own figures.
      </P>

      <H2>Rules to keep it honest</H2>
      <UL>
        <li>Compute the size before entry, from the stop you will actually use.</li>
        <li>Round down, not up, to whole units or the lot step your broker allows.</li>
        <li>Count fees and likely slippage as part of the risk on small stops.</li>
        <li>Never widen the stop after entry to keep the size; that raises the real risk.</li>
        <li>Record the planned risk on every trade so you can compute <A to="/blog/r-multiple-explained">R multiples</A> later.</li>
      </UL>
      <Callout title="Choosing the percentage">
        The percentage is your decision, not a recommendation. A journal helps you check whether the loss per trade stayed
        close to your plan; large deviations show where rules were broken.
      </Callout>
      <Disclaimer />
    </>
  );
}
