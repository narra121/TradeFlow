import { A, Callout, H2, H3, OL, P, Table, UL } from '../components/ArticleParts';
import { PLAN_LIMITS } from '../product-facts';

const limit = (feature: string) => PLAN_LIMITS.find((r) => r.feature === feature);
const imports = limit('Broker file imports');
const extraction = limit('AI extraction from screenshots/files');

export default function ImportingTradesFromBroker() {
  return (
    <>
      <P>
        You do not have to type every fill by hand to keep a journal. TradeQut&apos;s <em>Import</em> page takes the
        file your broker already gives you, or screenshots when there is no file, and shows every trade for review before
        anything is saved. This guide covers each route and what to check.
      </P>

      <H2>Supported broker files</H2>
      <Table
        caption="Where to download the file (menu names can differ by app version)"
        head={['Broker', 'File', 'Where to find it']}
        rows={[
          ['Zerodha', 'Console tradebook, CSV or XLSX', 'Console → Reports → Tradebook → segment and date range (at most 365 days per download)'],
          ['Zerodha', 'Console P&L statement, XLSX or CSV', 'Console → Reports → P&L. A per-symbol summary without trade times; the tradebook gives full trades'],
          ['Dhan', 'Global Transaction Report, CSV', 'Journal → Global Transactions → period. One row per contract per day, so trades are dated by day at average prices'],
          ['Upstox', 'Trade report, XLSX', 'Upstox web → Reports → Trade → segment and period'],
          ['Angel One', 'Trade history, XLSX', 'App → Account → Trades and charges → Download trade history. Dates only, no times of day'],
          ['Groww', 'Order history, XLSX or CSV', 'Profile → Reports → Order History (Stocks or F&O) → date range'],
          ['MetaTrader 4', 'Detailed report, HTML', 'Account History tab → right-click → Save as Detailed Report'],
          ['MetaTrader 5', 'History report, HTML or XLSX', 'Toolbox → History → right-click → Report'],
        ]}
      />
      <P>
        Leave <em>Source</em> on <em>Auto-detect</em> and TradeQut recognises the layout, or pick the broker yourself; each
        broker button shows its export steps. Files can be CSV, XLSX or HTML up to 4 MB.
      </P>

      <H2>How an import works</H2>
      <OL>
        <li>Open <em>Import</em> and choose the account the trades belong to.</li>
        <li>Drop the file on the page, paste it, or choose it from your computer.</li>
        <li>
          Review the table. Each row is marked <em>Ready</em>, <em>Needs a fix</em> (a value is missing or unclear; edit it in
          place) or <em>Already imported</em>.
        </li>
        <li>Import. Only the rows you kept are saved, and the page shows how many.</li>
      </OL>

      <H3>Duplicates</H3>
      <P>
        Every imported trade keeps a reference to the file record it came from. Import the same tradebook again, or an
        overlapping date range, and the trades already in that account are marked <em>Already imported</em> and skipped.
      </P>

      <H3>Charges for Indian brokers</H3>
      <P>
        Tradebooks list fills, not the charges on them. For Zerodha, Upstox, Angel One and Groww files, TradeQut estimates
        brokerage from the broker&apos;s standard plan, and STT, the NSE transaction charge and IPFT contribution, SEBI fee, stamp
        duty and GST from a dated table of rates, and records the total as the trade&apos;s fees, so P&amp;L is net. For NSE trades
        from 1 October 2024 those statutory charges use the rates in force on the trade date; for older trades the transaction
        charge is an approximation, because NSE then charged it by each broker&apos;s monthly volume, and small differences in
        the SEBI fee and GST are possible. STT on an option exercised at expiry is not included. Your contract note is the authoritative
        figure. Dhan&apos;s Global Transaction Report lists each day&apos;s charges, and TradeQut uses those instead of an estimate. Why these charges matter is explained in <A to="/blog/fo-trading-charges-india">F&amp;O charges in India</A>.
      </P>

      <H3>MetaTrader times and costs</H3>
      <P>
        MetaTrader reports use the broker&apos;s server time, and commission and swap are separate columns. TradeQut reads both
        and includes them in net P&amp;L. See the <A to="/blog/mt5-trading-journal">MT5 journal guide</A> for what to check.
      </P>

      <H2>Any other broker: CSV or Excel</H2>
      <P>
        Choose <em>Other broker</em> and upload a CSV or Excel export. You match your file&apos;s columns to the trade fields
        (symbol, side, quantity, prices, dates, fees) on the next step. No export at all? Download the CSV template from the
        Import page, fill in your trades and import it the same way.
      </P>

      <H2>Screenshots, when there is no file</H2>
      <P>
        Some prop-firm and broker dashboards have no export. Upload or paste screenshots of the trade list: PNG, JPG or WebP,
        up to 1 MB each and up to 15 at a time. AI extraction (Google Gemini, through OpenRouter) reads the trades, and the review table shows the
        screenshot behind each row so you can compare the numbers before importing.
      </P>
      <UL>
        <li>Capture whole rows with their column headers; do not crop too tightly.</li>
        <li>Use several clear screenshots rather than one zoomed-out image.</li>
        <li>Check prices and dates against the image: extraction can misread a digit.</li>
      </UL>

      <H2>Monthly limits</H2>
      <Table
        caption="Import limits by plan"
        head={['Feature', 'Free trial', 'Pro']}
        rows={[
          ['Broker file imports', imports?.trial ?? '', imports?.pro ?? ''],
          ['AI extraction from screenshots', extraction?.trial ?? '', extraction?.pro ?? ''],
        ]}
      />
      <P>
        The bar under the Import page title shows how many you have left this month. Plans are compared on the{' '}
        <A to="/pricing">pricing page</A>.
      </P>

      <Callout title="Automatic sync">
        MetaTrader 4 and 5, cTrader, Quantower and NinjaTrader 8 can send closed trades on their own with a free read-only add-on and an API key, on Pro and
        the free trial; Dhan, Interactive Brokers and OANDA sync with a token you paste in Settings → Connections. Start at <A to="/sync">TradeQut Sync</A>. Zerodha, Upstox, Angel One, Groww and other platforms still import by file.
      </Callout>

      <H2>After the import</H2>
      <P>
        Spot-check three or four trades against your broker&apos;s records: prices, dates, quantity and net P&amp;L. Then add the
        journal fields (strategy, mistakes, broken rules, a key lesson) to the trades you want to learn from. The{' '}
        <A to="/guide#importing-trades">user guide</A> shows the Import page step by step.
      </P>
    </>
  );
}
