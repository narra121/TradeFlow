import type { ReactNode } from 'react';
import { checkedOn } from '@/content/alternatives';
import { getJournalPricing, listPrice, monthlyText, yearlyText } from '../journal-pricing';
import { IMPORT_SOURCES, TRIAL_DAYS, proPrice } from '../product-facts';
import { A, Callout, Disclaimer, H2, OL, P, Screenshot, Sources, Table, UL, type Source } from '../components/ArticleParts';
import { RBI_SOURCES, RbiAlertNote } from '../components/RbiAlertNote';

/** Re-read every page in SOURCES before moving this date: the tables and the text state their contents as of this day. */
const CHECKED = '2026-12-05';

const usdMonth = proPrice('USD', 'month').display;
const usdYear = proPrice('USD', 'year').display;
const inrMonth = proPrice('INR', 'month').display;
const inrYear = proPrice('INR', 'year').display;

const indiaBrokers = IMPORT_SOURCES.filter((s) => !['mt4', 'mt5', 'generic_csv'].includes(s.id)).map((s) => s.name);
const indiaBrokerList = `${indiaBrokers.slice(0, -1).join(', ')} and ${indiaBrokers[indiaBrokers.length - 1]}`;

interface LimitRow {
  name: string;
  limit: string;
  assets: string;
  catchText: ReactNode;
}

interface FreeOption extends LimitRow {
  importing: string;
  analytics: string;
}

/** "Ticked" and "crossed out" quote the vendor's own plan table for its free plan. */
const FREE_OPTIONS: FreeOption[] = [
  {
    name: 'Spreadsheet (Excel or Google Sheets)',
    limit: 'No limit on trades, accounts or history. Excel for the web is free, and Google Sheets needs only a Google Account.',
    assets: 'Any: you choose the columns',
    catchText: (
      <>
        Manual. Charges and totals are only as right as your formulas; our{' '}
        <A to="/blog/trading-journal-excel-template">free NSE F&amp;O template</A> has them filled in.
      </>
    ),
    importing: 'Typed in or pasted from a broker file; no broker or MetaTrader link',
    analytics: 'The formulas, pivot tables and charts you build',
  },
  {
    name: 'TradesViz Basic',
    limit: '3,000 executions a month and 1 trading account; “free forever with no credit card required”',
    assets: 'Stocks only',
    catchText:
      'Options, futures, forex and crypto need a paid plan. Commission and fees tracking, stop-loss tracking and export management are not ticked for Basic.',
    importing:
      'Import is included and “Auto-sync trades” is ticked for Basic, for stock trades. Forex and CFDs are on the paid plans, so a MetaTrader account needs one.',
    analytics: 'A P&L calendar and base charts (“basic analytics”). Custom trade reports, risk and performance statistics, and trading rules are paid.',
  },
  {
    name: 'Tradervue Basic',
    limit: '30 trades a month; multiple trading accounts start at Silver',
    assets: 'Stocks, options, futures, forex',
    catchText:
      'No export to Excel on Basic, and commission and fee support is listed for Gold only. The free plan shows on the phone layout of the pricing page, not the desktop one.',
    importing: '“Trade import from brokers” is ticked for Basic, and the platform list includes MT4 and MT5. Broker Sync starts at Silver.',
    analytics: 'Overview and detailed reports, a dashboard, tagging and filtering. Advanced reports, MFE/MAE statistics and running P&L charts are paid.',
  },
  {
    name: 'Trademetria Free',
    limit: '30 imported orders a month, 1 account, 3 open positions; no credit card',
    assets: 'Equities, options, futures, forex, crypto, CFDs',
    catchText: 'Thirty orders is about 15 round trips. Broker auto-sync and “Export your trades” are crossed out on Free.',
    importing: 'File upload within the 30-order limit; the integrations list has MetaTrader 4 and 5, Zerodha and Dhan. Auto-sync is paid.',
    analytics:
      'Key metrics, historical performance, a daytrader report and a trade calendar, with commission and fees tracking. Rankings and time-of-day distributions are paid.',
  },
  {
    name: 'Kinfo Free',
    limit: '$0 “forever”, no credit card; no trade or account limit is stated',
    assets: 'Depends on the broker: its list is filtered by stocks, options, futures, crypto and FX/CFD',
    catchText:
      'Full history is a PRO feature ($24.90 a month), and notes and tags and data export are listed for PRO, not on the free card. It takes trades only from a broker on its list.',
    importing: '“Broker Auto Sync” over a read-only broker connection. No file upload, MetaTrader or Indian broker is named on its pricing or brokers pages.',
    analytics: '“Basic Analytics”. Advanced reports and custom periods are PRO.',
  },
  {
    name: 'Myfxbook',
    limit: 'No charge, paid for by ads; “Add as many accounts as you need”',
    assets: 'Accounts on MT4, MT5, cTrader, TradeLocker and other forex platforms',
    catchText: 'Account analysis, not a notes journal: its FAQ describes no per-trade notes. Real-time Live Update is $60 a year per account.',
    importing: 'Automatic, with no file to upload: MT4 and MT5 accounts connect in three ways, one of them the paid Live Update.',
    analytics: 'Analysis of each connected account, refreshed every 5 minutes for MT4',
  },
  {
    name: 'FX Blue',
    limit: 'No charge: “Nothing here costs money, now or later”',
    assets: 'Accounts on MT4, MT5, cTrader and four other forex platforms',
    catchText: 'Built to publish results. Its FAQ describes tags matched from an order’s comment, and no free-text notes.',
    importing: 'A publisher app on your platform, or account sync for MT4 and cTrader',
    analytics: 'A statistics page for each account, filtered by date, symbol and lot size, with tags from order comments',
  },
  {
    name: 'TradeNote, self-hosted',
    limit: 'No plan limits; open source under the GNU GPL v3',
    assets: 'Stocks, futures, forex, and call and put options',
    catchText:
      'You install it with Docker and MongoDB and look after updates and backups. The hosted version is paid: $4.99 a month after a 7-day trial.',
    importing:
      'Export files from 11 brokers and platforms, among them MetaTrader 5, NinjaTrader, Tradovate, Rithmic and Interactive Brokers, or its CSV template',
    analytics: 'Charts with filters by date, position, pattern and mistake; a daily diary, tags, screenshots and MFE',
  },
];

const NO_FREE_PLAN: LimitRow[] = [
  {
    name: 'TraderSync',
    limit: 'No free plan; “Try free for 7 days” on each plan',
    assets: 'No free plan',
    catchText: `Paid after the trial: Pro is ${listPrice('tradersync', 'Pro', 'month')} a month. The page does not say whether the trial needs a card.`,
  },
  {
    name: 'TradeZella',
    limit: 'No free plan and no free trial stated',
    assets: 'No free plan',
    catchText: `Paid from the start: plans begin at ${listPrice('tradezella', 'Essential', 'month')} a month.`,
  },
  {
    name: 'Edgewonk',
    limit: 'No free plan or free trial; a 14-day money-back guarantee',
    assets: 'No free plan',
    catchText: `Paid from the start: ${listPrice('edgewonk', 'One plan, every feature', 'month')} a month or ${listPrice('edgewonk', 'One plan, every feature', 'year')} a year.`,
  },
  {
    name: 'TradeQut',
    limit: `No free plan; a ${TRIAL_DAYS}-day free trial with every Pro feature, no card`,
    assets: 'No free plan',
    catchText: `After the trial the journal is read-only (view and export, not add, edit or delete) until you pay for Pro: ${usdMonth} a month, or ${inrMonth} in India.`,
  },
];

/** A row of the price table; `planName` must match a plan in journal-pricing.ts. */
function entryPlan(id: string, planName: string, label: string, before: string): ReactNode[] {
  const p = getJournalPricing(id);
  const plan = p.plans.find((x) => x.name === planName);
  if (!plan) throw new Error(`no plan ${planName} for ${id}`);
  return [label, monthlyText(p, plan), yearlyText(p, plan), before];
}

const SOURCES: Source[] = [
  { label: 'TradesViz pricing page', url: 'https://www.tradesviz.com/pricing/', checked: CHECKED },
  { label: 'Tradervue pricing page as served to phones (lists the free Basic plan)', url: 'https://www.tradervue.com/site/pricing-plans/', checked: CHECKED },
  { label: 'Tradervue pricing page, desktop layout (Silver and Gold only)', url: 'https://www.tradervue.com/site/pricing', checked: CHECKED },
  { label: 'Tradervue supported brokers and platforms', url: 'https://www.tradervue.com/site/platforms/', checked: CHECKED },
  { label: 'Trademetria pricing page', url: 'https://trademetria.com/pricing', checked: CHECKED },
  { label: 'Trademetria broker and platform integrations', url: 'https://trademetria.com/integrations/', checked: CHECKED },
  { label: 'Kinfo pricing page', url: 'https://kinfo.com/pricing', checked: CHECKED },
  { label: 'Kinfo supported brokers', url: 'https://kinfo.com/brokers', checked: CHECKED },
  { label: 'Kinfo home page (iOS and Android apps)', url: 'https://kinfo.com/', checked: CHECKED },
  { label: 'Myfxbook FAQ (read in a web browser)', url: 'https://www.myfxbook.com/faq', checked: CHECKED },
  { label: 'Myfxbook Help: Live Update', url: 'https://www.myfxbook.com/help/knowledge-base/live-update/', checked: CHECKED },
  { label: 'Myfxbook Help: how to add a trading account', url: 'https://www.myfxbook.com/help/knowledge-base/how-to-add-account/', checked: CHECKED },
  { label: 'FX Blue registration page', url: 'https://www.fxblue.com/register', checked: CHECKED },
  { label: 'FX Blue FAQ', url: 'https://www.fxblue.com/faq', checked: CHECKED },
  { label: 'TradeNote website (features and pricing)', url: 'https://tradenote.co/', checked: CHECKED },
  { label: 'TradeNote supported brokers and import template', url: 'https://tradenote.co/brokers.html', checked: CHECKED },
  { label: 'TradeNote source code and licence on GitHub', url: 'https://github.com/Eleven-Trading/TradeNote', checked: CHECKED },
  { label: 'TraderSync pricing page (read in a web browser)', url: 'https://tradersync.com/pricing/', checked: CHECKED },
  { label: 'TradeZella pricing page', url: 'https://www.tradezella.com/pricing', checked: CHECKED },
  { label: 'Edgewonk pricing page', url: 'https://edgewonk.com/pricing', checked: CHECKED },
  { label: 'Microsoft: free Microsoft 365 for the web (Excel)', url: 'https://www.microsoft.com/en-us/microsoft-365/free-office-online-for-the-web', checked: CHECKED },
  { label: 'Google Sheets', url: 'https://workspace.google.com/products/sheets/', checked: CHECKED },
];

const option = (name: string) => <span className="block font-semibold text-foreground max-md:min-w-[8rem]">{name}</span>;
// On phones the tables scroll sideways instead of squeezing each column to a word or two per line.
const wide = (c: ReactNode) => <span className="block max-md:min-w-[11rem]">{c}</span>;

export default function BestFreeTradingJournal() {
  const read = checkedOn(CHECKED);
  return (
    <>
      <P>
        Most pages that rank for &ldquo;free trading journal&rdquo; list products that are free for a week or two. This one separates the journals that
        stay free from the ones that only have a trial, and gives the limit on each free plan in the vendor&apos;s own unit. Every figure was read on
        the vendor&apos;s own pricing or help page on {read}, and each page is linked under Sources.
      </P>
      <P>
        TradeQut publishes this page, and TradeQut is not free: it has a {TRIAL_DAYS}-day free trial and then a paid plan. It is listed with the other
        paid journals below, on the same terms.
      </P>

      <H2>Free trading journals compared</H2>
      <Table
        caption={`What stays free and the catch with each, then four popular journals with no free plan, from each vendor’s own pages (read ${read})`}
        head={['Option', 'Free limit', 'Asset classes on the free plan', 'The catch']}
        rows={[...FREE_OPTIONS, ...NO_FREE_PLAN].map((o) => [option(o.name), wide(o.limit), wide(o.assets), wide(o.catchText)])}
      />
      <P>
        &ldquo;Ticked&rdquo; and &ldquo;crossed out&rdquo; quote the vendor&apos;s own plan table for its free plan. The next table covers the free
        options only: how trades get in and what you can see once they are there.
      </P>
      <Table
        caption={`Import and analytics on each free option (read ${read})`}
        head={['Option', 'Broker or MetaTrader import', 'Analytics on the free plan']}
        rows={FREE_OPTIONS.map((o) => [option(o.name), wide(o.importing), wide(o.analytics)])}
      />
      <P>
        Two rows are not journals in the usual sense: Myfxbook and FX Blue build an analysis page from a trading account, and we found no per-trade
        notes in either FAQ (not checked inside an account). TradeNote is a journal, but it is free software, not a free service: you run it on your
        own computer or server.
      </P>

      <H2>Popular journals that have no free plan</H2>
      <P>
        TraderSync, TradeZella, Edgewonk and TradeQut turn up in most &ldquo;best free trading journal&rdquo; lists without a free plan on their own
        pricing page; they are the last four rows of the first table. A trial is useful for testing an importer, but it is not a free journal.
      </P>
      <P>
        The trials differ in what happens at the end. TraderSync&apos;s page does not say whether its 7-day trial needs a card. Edgewonk charges first
        and refunds within 14 days. TradeQut&apos;s {TRIAL_DAYS}-day trial needs no card, and when it ends nothing is charged: the journal stays
        readable and exportable until you upgrade (<A to="/pricing">TradeQut pricing</A>).
      </P>

      <H2>What a free plan usually limits</H2>
      <P>
        The free plans in the tables are cut in the same places. Check each against a normal month of your own trading before you import anything.
      </P>
      <UL>
        <li>
          <strong>Volume, in the vendor&apos;s unit.</strong> TradesViz counts executions (3,000 a month), Tradervue counts trades (30 a month) and
          Trademetria counts imported orders (30 a month). An execution is one fill, so a position you scale into twice and out of twice is four
          executions and one trade.
        </li>
        <li>
          <strong>Accounts.</strong> TradesViz Basic and Trademetria Free allow one trading account, and Tradervue lists multiple accounts from Silver. A
          second broker or a prop-firm account means a paid plan or a second tool.
        </li>
        <li>
          <strong>Asset classes.</strong> TradesViz Basic is stocks only; its paid plans add options, futures, forex, crypto and CFDs.
        </li>
        <li>
          <strong>Sync.</strong> Tradervue lists Broker Sync from Silver and Trademetria crosses out broker auto-sync on Free; both still take a file.
          TradesViz Basic and Kinfo Free include auto-sync.
        </li>
        <li>
          <strong>History.</strong> Kinfo lists &ldquo;Full History&rdquo; under PRO, and TradesViz lists &ldquo;extended data retention&rdquo; under Pro.
          Neither page says how far back the free plan goes.
        </li>
        <li>
          <strong>Fees and reports.</strong> Commission and fees tracking is not ticked for TradesViz Basic and is listed for Gold only at Tradervue, so
          check whether the P&amp;L you see is before or after costs. The deeper reports, such as risk statistics, MFE/MAE and rankings, are paid on
          all three.
        </li>
      </UL>
      <Callout title="Check the way out before you go in">
        Two of the free plans exclude export: Tradervue Basic has no export to Excel, and Trademetria Free crosses out &ldquo;Export your
        trades&rdquo;. Two more list it only with paid plans: TradesViz leaves export management unticked for Basic, and Kinfo lists data export
        among its PRO features. Before you put a year of trades into a free journal, find out how you would get them out.
      </Callout>

      <H2>What leaving out charges does to the numbers: one test</H2>
      <P>
        To see how much the before-costs view hides, we ran the sample tradebook built into our free{' '}
        <A to="/resources/zerodha-tradebook-analyzer">Zerodha tradebook analyzer</A> on 24 December 2026. The sample is 30 made-up executions
        dated 5 to 16 October 2026, not a real account. The analyzer estimates charges on NSE futures and options only, with brokerage at
        Zerodha&apos;s published rate: ₹20 per executed order for options, and 0.03% or ₹20, whichever is lower, for futures.
      </P>
      <Screenshot
        src="/blog/free-trading-journal/zerodha-sample-charges-by-segment.webp"
        alt="Zerodha tradebook analyzer, sample data by segment: F&O futures gross +₹1,040.00, estimated charges ₹1,944.46, net −₹904.46"
        width={1000}
        height={226}
        caption="The analyzer's By segment table for its sample tradebook, 24 Dec 2026. Equity charges are not estimated there."
      />
      <UL>
        <li>
          <strong>All 14 closed round trips:</strong> +₹4,871.75 before charges and +₹2,565.40 after the ₹2,306.35 estimated on the eight F&amp;O
          round trips. The F&amp;O charges alone took 47% of the gross.
        </li>
        <li>
          <strong>Futures flipped sign.</strong> Two NIFTY futures round trips made +₹1,040.00 on prices and lost ₹904.46 once ₹1,944.46 of charges
          came off.
        </li>
        <li>
          <strong>STT was most of it:</strong> ₹1,686.22 of the ₹2,306.35. Brokerage was ₹320.00.
        </li>
      </UL>
      <P>
        A free plan that shows P&amp;L before costs would have called those futures trades winners. If you trade F&amp;O, check that a journal
        records charges per trade before you judge a setup by it, or keep a column for them yourself. The analyzer needs no account and keeps
        nothing, so it is a quick way to see your own month net of charges before choosing anything.
      </P>

      <H2>Free trading journal for stocks</H2>
      <P>
        Stock traders have the most choice. TradesViz Basic has the largest stated monthly cap of the free plans: 3,000 executions a month on one
        account, with stocks the one asset class it allows. Its pricing page lists the US, Canada, India, Australia, the EU, the UK and Singapore as supported
        markets.
      </P>
      <P>
        Tradervue Basic and Trademetria Free fit someone who trades a few times a week: 30 trades or 30 orders a month is one or two a trading day.
        Kinfo Free states no trade limit, but it takes trades only from a broker on its list, which included Charles Schwab, Fidelity, E-Trade,
        Robinhood and Interactive Brokers when read.
      </P>
      <P>
        Above those limits, or with more than one account, the free choices are a spreadsheet or self-hosted TradeNote. Both cost time instead of money.
        For a side-by-side with TradeQut, see <A to="/alternatives/tradesviz">TradeQut and TradesViz compared</A> and{' '}
        <A to="/alternatives/tradervue">TradeQut and Tradervue compared</A>.
      </P>

      <H2>Free trading journal for futures</H2>
      <P>
        Four free options list futures. Tradervue Basic ticks futures support and Trademetria Free lists futures, each inside its limit of 30 a month.
        Kinfo lists futures for brokers such as NinjaTrader, AMP Futures and TradeStation. TradeNote takes export files from Tradovate, NinjaTrader,
        Rithmic and TopstepX, with no limit if you host it. TradesViz keeps futures on its paid plans.
      </P>
      <P>
        Thirty trades is a few sessions for an active intraday futures trader. If that is you, the free options without a cap are TradeNote and a
        spreadsheet.
      </P>
      <P>
        Futures commission and exchange fees are charged per contract on each side. Trademetria Free
        includes commission and fees tracking; Tradervue lists commission and fee support for Gold only. In a spreadsheet, enter the contract
        multiplier and the per-contract fees yourself, then check one trade against the broker statement.
      </P>

      <H2>Free trading journal for forex, MT4 and MT5</H2>
      <P>
        MetaTrader traders have two free services that need no file upload. Myfxbook&apos;s FAQ says &ldquo;Our service is absolutely free. We make
        money by showing you ads&rdquo;, with no limit on the number of accounts. FX Blue&apos;s registration page says &ldquo;Nothing here costs money,
        now or later&rdquo;. Both read the account itself, through a connection or a small publisher app, and build statistics from it.
      </P>
      <P>
        Both answer &ldquo;how is this account doing?&rdquo;. Neither is built to answer &ldquo;why did I take this trade?&rdquo;. For a journal with
        notes, Tradervue Basic lists forex within 30 trades a month, and Tradervue&apos;s platform list includes MT4 and MT5. Trademetria Free lists
        forex within 30 orders a month, and its integrations page has MetaTrader 4 and 5. Self-hosted TradeNote imports MetaTrader 5 files. TradesViz
        keeps forex on its paid plans.
      </P>
      <P>
        TradeQut reads the MetaTrader 4 Detailed Report and the MetaTrader 5 history report as files you upload, during the trial and on Pro, and
        shows P&amp;L in the account currency, not in pips. The <A to="/mt5-trading-journal">MT5 trading journal</A> and{' '}
        <A to="/forex-trading-journal">forex trading journal</A> pages show what the import reads, and{' '}
        <A to="/alternatives/myfxbook">TradeQut and Myfxbook compared</A> sets the two side by side.
      </P>
      <RbiAlertNote listed={['MetaTrader']} />

      <H2>Free trading journal for Indian F&amp;O</H2>
      <P>
        For NSE futures and options the free plans are a weak fit. TradesViz lists India among its supported markets, but Basic is stocks only, so
        F&amp;O needs Pro at {listPrice('tradesviz', 'Pro', 'month')} a month. Trademetria&apos;s integrations page lists Zerodha, Dhan and Fyers for
        file upload, not sync, and its free plan stops at 30 orders a month. Neither Kinfo&apos;s broker list nor Tradervue&apos;s platform list names
        Zerodha or Upstox.
      </P>
      <P>
        The free option without a cap is a spreadsheet. Our <A to="/blog/trading-journal-excel-template">NSE F&amp;O Excel template</A> is a free
        download with one row per round trip and estimated brokerage, STT, exchange charge, SEBI fee, stamp duty and GST, so the P&amp;L column is net
        of charges. The charges are estimates; your contract note is the authority.
      </P>
      <P>
        TradeQut reads trade files from {indiaBrokerList} during the trial and on Pro, at {inrMonth} a month or {inrYear} a year. The{' '}
        <A to="/trading-journal-india">trading journal for India</A> page covers the broker files and the charges it estimates.
      </P>

      <H2>Free trading journal app, software or spreadsheet</H2>
      <P>The three words describe different things, and the difference is where your trades are kept.</P>
      <UL>
        <li>
          <strong>App or web service:</strong> your trades sit on the vendor&apos;s servers. The least setup, and the importers are maintained for
          you, but the free plan&apos;s limits are the vendor&apos;s to change.
        </li>
        <li>
          <strong>Software you install, such as TradeNote:</strong> no plan limits and your data stays where you run it, in exchange for installing,
          updating and backing it up.
        </li>
        <li>
          <strong>Spreadsheet:</strong> a file you own, with no limits and no account, but every import is a copy and paste and every statistic is a
          formula you wrote.
        </li>
      </UL>
      <P>
        If you want the journal on your phone, check for a real app. Kinfo&apos;s site says it is available on iOS and Android, and the TradesViz
        pricing page links to its App Store and Google Play apps. Trademetria offers a progressive web app, a site you install from the browser, and
        TradeNote describes itself as responsive on mobile devices. TradeQut is a web app that works in desktop and mobile browsers; it has no native
        mobile app.
      </P>

      <H2>When paying makes sense</H2>
      <P>
        A free plan stops fitting when you pass its monthly limit, add a second account, or trade something it does not cover. At that point the
        question is the price of the cheapest plan that removes the limit.
      </P>
      <Table
        caption={`Cheapest paid plan of each journal: list prices read on ${read}, promotions left out`}
        head={['Plan', 'Billed monthly', 'Billed yearly', 'Before you pay']}
        rows={[
          [
            'TradeQut Pro',
            `${usdMonth} (${inrMonth} in India)`,
            `${usdYear} a year (${inrYear} in India)`,
            `${TRIAL_DAYS}-day free trial, no card; no free plan`,
          ],
          ['TradeNote, cloud-hosted', '$4.99', 'Not stated', '7-day free trial, no card; self-hosting is free'],
          entryPlan('trademetria', 'Basic', 'Trademetria Basic', 'Free plan'),
          entryPlan('tradesviz', 'Pro', 'TradesViz Pro', 'Free Basic plan; 7-day free trial'),
          ['Kinfo PRO', '$24.90', 'Yearly billing “saves 25%”; the figure was not read', 'Free plan'],
          entryPlan('tradervue', 'Silver', 'Tradervue Silver', 'Free Basic plan; 7-day free trial'),
          entryPlan('tradersync', 'Pro', 'TraderSync Pro', '7-day free trial; no free plan'),
          entryPlan('tradezella', 'Essential', 'TradeZella Essential', 'Neither a free plan nor a free trial is stated'),
          entryPlan('edgewonk', 'One plan, every feature', 'Edgewonk (one plan)', '14-day money-back guarantee; no free plan or trial'),
        ].map((r) => [option(r[0] as string), ...r.slice(1).map(wide)])}
      />
      <P>
        TradesViz showed rupee prices when read from India, so compare it with TradeQut&apos;s rupee price, and the dollar plans with the dollar price.
        The cheapest plan is not always unlimited: Trademetria Basic stops at 500 orders a month and one account, TradeZella Essential connects one
        active account, and TraderSync Pro five. Every plan of each journal is on{' '}
        <A to="/trading-journal-pricing">trading journal pricing compared</A>.
      </P>
      <P>
        Price is one input. Tradervue Silver lists Broker Sync, and TradesViz and Kinfo include auto-sync even on their free plans. TradeQut syncs
        MetaTrader, cTrader, Quantower and NinjaTrader with free read-only add-ons on Pro and the trial, and reads files for other brokers. If sync is what you would be paying for, the cheapest plan is not the right one. TradeQut Pro covers
        unlimited trading accounts and manual trades, broker file imports (fair use 200 a month) and analytics that show the cost of each broken rule;
        the <A to="/pricing">pricing page</A> has the whole list.
      </P>

      <H2>How to choose in 30 minutes</H2>
      <OL>
        <li>Take one month of your own broker file or MetaTrader report.</li>
        <li>Count that month in each vendor&apos;s unit (executions, orders, trades) and cross out the free plans it does not fit.</li>
        <li>Import the file into two tools, a free plan or a free trial, and into a spreadsheet.</li>
        <li>Check that total P&amp;L after charges matches your broker&apos;s own report in each.</li>
        <li>Export the trades again and open the file. If the plan does not allow it, decide now whether you can live with that.</li>
        <li>
          Ask one real question, such as &ldquo;which setup lost the most?&rdquo;. Keep the tool that answers it with the least work.
        </li>
      </OL>

      <Sources items={[...SOURCES, ...RBI_SOURCES]} />
      <Disclaimer>
        TradeQut is one of the products in this comparison. We state each tool&apos;s limits as shown on its own pages on {read}; vendors change plans,
        so confirm on the linked page before you rely on a number. Not investment advice.
      </Disclaimer>
    </>
  );
}
