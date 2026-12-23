import { A, Callout, Disclaimer, H2, H3, OL, P, Sources, Table, UL } from '../components/ArticleParts';
import { getMetaTraderPage } from '../forex-platforms';
import { VIDEO_LINKS } from '../product-facts';
import { RBI_SOURCES, RbiAlertNote } from '@/content/components/RbiAlertNote';

const mt5 = getMetaTraderPage('mt5');

export default function Mt5TradingJournal() {
  return (
    <>
      <Callout title="Import the report instead of retyping it">
        TradeQut reads this report as it is, {mt5.fileTypes}, and turns every closed position into a journal entry with net P&amp;L after
        commission and swap. The <A to={mt5.path}>MT5 trading journal</A> page lists each column it reads, and{' '}
        <A to={VIDEO_LINKS.mt5Import}>a 28-second video</A> shows it.
      </Callout>
      <H2>Four ways to keep an MT5 trading journal</H2>
      <P>
        MetaTrader 5 keeps your history but has no place for a plan, a stop you meant to use or a note on why you took the
        trade. A journal adds that. What differs between journals is how the trades get in, and that decides how much work
        each week takes.
      </P>
      <Table
        caption="How MT5 trades reach a journal, by method. Vendor pages read 23 Dec 2026."
        head={['Method', 'How trades arrive', 'Your weekly work', 'Examples']}
        rows={[
          ['History report and a spreadsheet', 'You copy rows from the report', 'Copy every trade, add notes', 'Excel, Google Sheets'],
          ['Report file upload', 'You save the Report and upload it', 'One export and upload', 'Tradervue (HTML report), TradeQut (HTML or Excel report)'],
          ['Expert Advisor on a chart', 'An EA sends closed trades while desktop MT5 runs', 'None once attached', 'TradesViz MT5 Sync v3, TradeQut Sync'],
          ['Read-only broker login', 'The journal reads the account with your MetaTrader login', 'None once connected', 'TradeZella'],
        ]}
      />
      <UL>
        <li>
          <strong>Spreadsheet</strong>: free and fully yours, but every trade is typed or pasted, and commission and swap
          are easy to drop. The <A to="/blog/trading-journal-excel-template">Excel template</A> has the columns.
        </li>
        <li>
          <strong>File upload</strong>: one report per week or month brings in every closed position with its costs.
          Tradervue&apos;s MT5 guide asks you to pick your terminal&apos;s time zone before the upload; TradeQut reads the
          report times as UTC and warns you, as the worked example below shows.
        </li>
        <li>
          <strong>Expert Advisor</strong>: an EA only runs while desktop MT5 is open. TradesViz says its v3 EA cannot load in
          MT4, the MT5 mobile app or the web terminal. MetaTrader also blocks web requests until you add the journal&apos;s
          address under Tools, Options, Expert Advisors. <A to="/sync/mt5">TradeQut Sync for MT5</A> lists the exact address
          and what the EA reads.
        </li>
        <li>
          <strong>Read-only login</strong>: no export and no EA, but you hand the journal a MetaTrader login. TradeZella
          describes it as read-only access that cannot place trades, and offers file upload when your broker is not
          supported.
        </li>
      </UL>
      <P>
        The MQL5 Market also sells and gives away journal EAs that keep notes on the chart itself. Read each listing&apos;s
        reviews and its description of where your data goes before you attach one.
      </P>

      <H2>Get your history out of MetaTrader</H2>
      <OL>
        <li>Open the terminal&apos;s Toolbox (View &rarr; Toolbox, or Ctrl+T) and go to the History tab.</li>
        <li>Choose the period you want (for example all history or the last month).</li>
        <li>Right-click inside the list and choose <em>Report</em>. MetaTrader 5&apos;s help describes the report as an HTML file.</li>
        <li>Some builds also offer XLSX; use it if your journal imports spreadsheets.</li>
      </OL>
      <P>
        MetaTrader 4 has a similar account history tab with a report option. Menu names differ between versions and brokers,
        so follow your own terminal&apos;s menu.
      </P>

      <H2>What to check in the file</H2>
      <UL>
        <li>
          <strong>Time zone</strong>: times in the history are in your broker&apos;s server time, not your local time. Convert
          before you analyse sessions or hours.
        </li>
        <li>
          <strong>Commission and swap</strong>: they are separate columns; net P&amp;L is profit plus commission plus swap.
        </li>
        <li>
          <strong>Partial closes</strong>: a position closed in parts appears as several rows. Group them as one trade if you
          want one result per decision.
        </li>
      </UL>

      <H2>Worked example: one MT5 trade from the report to the journal</H2>
      <P>
        Take a hypothetical buy of 0.50 lot EURUSD on a USD account, held overnight. Below is its row from the Positions table,
        one column per line in report order. The figures are made up.
      </P>
      <Table
        caption="One hypothetical closed position from an MT5 history report, Positions table"
        head={['Report column', 'Value', 'What it holds']}
        rows={[
          ['Time', '2026.11.10 15:20:00', 'Open time, server clock'],
          ['Position', '700245', 'Position number'],
          ['Symbol', 'EURUSD', 'Pair'],
          ['Type', 'buy', 'Direction'],
          ['Volume', '0.50', 'Lots'],
          ['Price', '1.08500', 'Entry price'],
          ['S / L', '1.08300', 'Stop loss'],
          ['T / P', '1.08900', 'Take profit'],
          ['Time', '2026.11.11 10:05:00', 'Close time, server clock'],
          ['Price', '1.08800', 'Exit price'],
          ['Commission', '−3.50', 'Broker charge, printed as a negative number'],
          ['Swap', '−1.20', 'Overnight financing the trade paid'],
          ['Profit', '150.00', 'Result in USD before commission and swap'],
        ]}
      />
      <OL>
        <li>
          Add the three money columns as the report prints them. Commission and swap already carry a minus sign, so the net
          result is 150.00 + (−3.50) + (−1.20) = <strong>145.30 USD</strong>.
        </li>
        <li>
          Work out the planned risk. The S/L sits 1.08500 − 1.08300 = 0.00200 below the entry, which is 20 pips at 0.0001 a
          pip. On a USD account one pip on 1.00 lot of EURUSD is worth 10 USD, so 0.50 lot risked 20 × 10 × 0.50 ={' '}
          <strong>100 USD</strong> at the stop. The <A to="/resources/pip-calculator">pip value calculator</A> covers other
          pairs, and the <A to="/resources/position-size">position size calculator</A> runs the sum backwards, from the money
          at risk to the lot size.
        </li>
        <li>
          Check the Profit column against the prices. The exit is 30 pips above the entry (1.08800 against 1.08500), and 30
          × 10 × 0.50 = 150 USD, the figure in the report.
        </li>
        <li>
          Express the result in R. On prices the trade made 30 ÷ 20 = 1.5R; after costs it made 145.30 ÷ 100 = 1.45R. Pick
          one of the two and use it for every trade.
        </li>
        <li>
          Convert the times before you tag the session. The report&apos;s 15:20 is on the broker&apos;s server clock. If that
          server runs at UTC+2, the trade opened at 13:20 UTC, or 18:50 in India (UTC+5:30). Tag the session and the hour
          from the converted time.
        </li>
      </OL>

      <H3>Common mistakes</H3>
      <UL>
        <li>
          Journaling the Profit column as the result. Had this position hit its stop with the same costs, Profit would read
          −100.00, but the account would lose 104.70 USD: 1R on prices, 1.05R after costs.
        </li>
        <li>
          Subtracting costs that are already negative. 150.00 − (−3.50) − (−1.20) gives 154.70 USD, which adds the 4.70 USD
          of costs back instead of taking it off.
        </li>
      </UL>

      <H3>Check your own numbers</H3>
      <P>
        Repeat step 3 on a few trades in a pair quoted in your account currency, such as EURUSD on a USD account: pips ×
        pip value × lots must equal Profit. Then add Profit, Commission and Swap across every closed position and compare
        the total with the net P&amp;L of the free <A to="/resources/mt5-report-analyzer">MT5 report analyzer</A>, which
        does the same sum in your browser.
      </P>
      <P>
        TradeQut reads the same file: this position comes in with its lots, prices, stop and target, the 4.70 USD of
        commission and swap in its fees, a net P&amp;L of 145.30 USD in the account currency (not in pips) and 1.5R, because
        TradeQut takes R from the prices and the S/L before costs. The import treats report times as UTC and warns you about
        it, so if your broker&apos;s server runs at UTC+2, hour-of-day and weekday results are shifted by two hours.
      </P>

      <H2>What forex and prop traders should journal</H2>
      <UL>
        <li>Pair, direction, stop, target, and the risk in money at the stop (not just pips).</li>
        <li>Session of entry, using one fixed time zone.</li>
        <li>Daily and overall loss against your firm&apos;s limits if you trade a funded account.</li>
        <li>A mistake tag and one line on why you took the trade.</li>
      </UL>
      <Callout title="Prop-firm rules differ">
        How a firm measures its daily and overall loss limits (balance or equity, which time zone resets the day) and any
        consistency rules differ and change. Write your firm&apos;s current rules into your journal from its own page.
      </Callout>
      <RbiAlertNote listed={['MetaTrader']} />
      <P>
        TradeQut imports MetaTrader 4 and 5 reports; the <A to="/mt5-trading-journal">MT5 trading journal</A> page lists every column it
        reads. Read{' '}
        <A to="/blog/prop-trading-challenges">prop trading challenges</A> and{' '}
        <A to="/blog/forex-trading-journal">what forex traders should track</A> next.
      </P>

      <Sources
        items={[
          {
            label: 'MetaTrader 5 Help: Trading Report',
            url: 'https://www.metatrader5.com/en/terminal/help/trading_advanced/history_report',
            checked: '2026-11-11',
          },
          {
            label: 'Tradervue: MetaTrader 5 (MT5) import',
            url: 'https://tradervue.com/site/platforms/metatrader-5-(mt5)',
            checked: '2026-12-23',
          },
          {
            label: 'TradesViz: auto-import MetaTrader with MT5 Sync v3',
            url: 'https://tradesviz.com/blog/auto-import-metatrader/',
            checked: '2026-12-23',
          },
          {
            label: 'TradeZella: Forex trading journal, MT4/MT5 integration and setup',
            url: 'https://www.tradezella.com/blog/forex-trading-journal',
            checked: '2026-12-23',
          },
          ...RBI_SOURCES,
        ]}
      />
      <Disclaimer />
    </>
  );
}
