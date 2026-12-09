import type { Source } from './components/ArticleParts';
import type { FaqItem } from './product-facts';

/**
 * Facts for the /sync pages. Download names, statuses and the connection flow mirror the sync contract
 * (TradeQut-Research/auto-import/build/CONTRACT.md sections 5 and 8); change both together.
 */
export interface SyncPlatform {
  id: 'mt5' | 'mt4' | 'ctrader' | 'quantower' | 'ninjatrader';
  name: string;
  short: string;
  path: string;
  /** What the add-on is called on that platform, as used mid-sentence. */
  kind: string;
  /** What the add-on reads, as the end of "It reads ...". */
  reads: string;
  h1: string;
  shortAnswer: string;
  downloads: { file: string; what: string }[];
  /** Steps before the key is pasted. */
  installSteps: string[];
  /** Steps after the key is pasted. */
  runSteps: string[];
  /** Platform limits worth knowing before installing. */
  limits: string[];
  /** Problems specific to this platform, after the shared 401 / plan / nothing-happens rows. */
  troubleshooting: [string, string][];
  faq: FaqItem[];
  sources: Source[];
}

export const SYNC_VERSION = '1.0.0';
export const SYNC_API_HOST = 'https://api.tradequt.com';
export const SYNC_DOWNLOAD_DIR = '/downloads/sync';
export const CONNECTIONS_PATH = '/app/settings/connections';

/** Statuses every add-on shows; the wording is the add-on's, the meaning is TradeQut's. */
export const SYNC_STATUSES: [string, string, string][] = [
  ['Open TradeQut → Settings → Connections to connect this account', 'The add-on found your broker account but you have not connected it yet.', 'Open Settings → Connections, pick the TradeQut account and the history to bring in, then press Connect. Nothing is sent before that.'],
  ['Sync paused: TradeQut Pro needed', 'TradeQut answered that a Pro plan is required: the free trial is over and the account is not on Pro.', 'Upgrade on the Pricing page. Sync resumes on its own and sends what it missed.'],
  ['API key rejected; paste a key from Settings → Connections', 'TradeQut answered 401: the key was mistyped, revoked, or is not a TradeQut sync key.', 'Generate a new key in Settings → Connections and paste it into the add-on. Extra spaces around a pasted key are ignored.'],
  ['Ignored or disconnected', 'You pressed Ignore or Disconnect for this broker account.', 'The add-on sends nothing. Open Settings → Connections to change it. Trades already saved stay.'],
  ['Waiting (rate limit or no connection)', 'Too many requests in a minute, or the network or the server was unreachable.', 'The add-on waits and tries again on its next minute. Nothing is lost, because every run re-checks the last seven days.'],
];

const SHARED_SOURCES = {
  mql5: {
    label: 'MQL5 reference: WebRequest',
    url: 'https://www.mql5.com/en/docs/network/webrequest',
    checked: '2026-12-06',
  },
  mql4: {
    label: 'MQL4 reference: WebRequest',
    url: 'https://docs.mql4.com/common/webrequest',
    checked: '2026-12-06',
  },
} satisfies Record<string, Source>;

const keyAdvice: FaqItem = {
  question: 'Is it safe to paste the key into the add-on?',
  answer:
    'The key can only send closed trades to TradeQut. It cannot read your journal, and it is rejected everywhere else in the API. It is stored in the add-on’s settings on your computer, so keep screenshots of that dialog and saved settings files private. If it leaks or the computer changes hands, revoke it in Settings → Connections and make a new one.',
};

const wrongInstance = (what: string): FaqItem => ({
  question: 'Can I run it on two computers or two accounts?',
  answer: `Run one copy for each broker account. A second copy on the same account only repeats work. Different broker accounts can each run their own copy ${what}, and each shows up as its own connection in TradeQut.`,
});

export const SYNC_PLATFORMS: SyncPlatform[] = [
  {
    id: 'mt5',
    name: 'MetaTrader 5',
    short: 'MT5',
    path: '/sync/mt5',
    kind: 'Expert Advisor',
    reads: 'the closed positions in your account history',
    h1: 'MT5 sync: send closed trades to TradeQut automatically',
    shortAnswer:
      'Download the TradeQut Sync Expert Advisor, add https://api.tradequt.com to MetaTrader 5’s WebRequest list, paste an API key from Settings → Connections and attach it to any chart. About a minute later the account shows in TradeQut as Detected; you connect it, and every closed position is sent from then on. It only reads history and places no orders.',
    downloads: [
      { file: 'TradeQutSync-MT5.ex5', what: 'The compiled Expert Advisor. This is the file you install.' },
      { file: 'TradeQutSync-MT5.mq5', what: 'The source, so you or your broker can read exactly what it does.' },
    ],
    installSteps: [
      'In MetaTrader 5 choose File → Open Data Folder, open the MQL5 folder and then Experts, and copy TradeQutSync-MT5.ex5 into it.',
      'In the Navigator, right-click Expert Advisors and choose Refresh. TradeQutSync appears in the list.',
      'Choose Tools → Options → Expert Advisors, tick Allow WebRequest for listed URL, and add https://api.tradequt.com to the list. MetaTrader blocks every web address that is not on this list.',
    ],
    runSteps: [
      'Drag TradeQutSync from the Navigator onto any chart. The symbol does not matter; it reads the whole account, not the chart’s symbol.',
      'On the Inputs tab, paste your key into ApiKey. Leave BaseUrl as it is.',
      'Press OK. The chart’s status text shows the state, the bound account name, the last sync time and how many trades were sent.',
    ],
    limits: [
      'It runs only while the desktop terminal is open and logged in. If the terminal is closed for a week, the next start sends the last seven days; for a longer gap, ask for a backfill from Settings → Connections.',
      'It takes the chart’s one Expert Advisor slot. If you run a trading EA on every chart, open a spare chart for this one.',
      'A closed position is sent once it has been closed for a minute, with its deals added up: total lots, average entry and exit, and the summed commission, swap and profit.',
      'MetaTrader’s phone and web apps cannot run an Expert Advisor, so this works only with the desktop terminal.',
    ],
    troubleshooting: [
      ['The chart says “WebRequest blocked” with error 4014', 'MetaQuotes documents 4014 for a WebRequest call from the wrong kind of program: an indicator cannot call it, an Expert Advisor can. Check that you attached TradeQutSync from the Expert Advisors list, then check that https://api.tradequt.com is on the allowed list exactly as written, with https:// and no trailing path. MetaQuotes does not say which code an address missing from the list returns, so treat 4014 as either cause.'],
      ['It does nothing after you attach it', 'Open the Experts tab at the bottom of the terminal; the add-on writes its messages there. Also check that the chart shows the EA’s name in its top right corner, which means it is attached.'],
      ['The same trade seems to appear twice', 'It should not: a position is saved once, whether it arrived by the add-on or by an MT5 history report. If a trade looks like one you already have but came from a different source, the add-on holds it in Needs review for you to keep or discard, and a file import shows it unticked as a Possible duplicate.'],
    ],
    faq: [
      {
        question: 'Does the MT5 add-on place or change orders?',
        answer:
          'No. It has no order functions at all, only calls that read account history, and the source file is on this page so you can check. TradeQut never asks for your MetaTrader login or investor password; the add-on runs inside your own terminal.',
      },
      {
        question: 'I already imported a history report. Will sync double my trades?',
        answer:
          'No. An imported report and the add-on name a position the same way, by its MT5 position number, so a position that is already in TradeQut is skipped. A trade you deleted does not come back either; a later file import shows it as Deleted earlier and leaves it unticked.',
      },
      {
        question: 'How far back does it go?',
        answer:
          'When you connect the account you choose: all history, the last 30 days, from your last imported trade, or from a date. After that it re-checks the last seven days every minute. The terminal only holds the history it has loaded, so for very old trades a history report import is still the way.',
      },
      {
        question: 'Does it work with a prop firm MT5 account?',
        answer:
          'It works wherever you can attach an Expert Advisor. Whether you may is your firm’s rule, not TradeQut’s, so read the firm’s terms on EAs and third-party tools before you attach it. If the answer is no, importing a history report needs nothing installed.',
      },
      keyAdvice,
      wrongInstance('on its own terminal'),
    ],
    sources: [SHARED_SOURCES.mql5],
  },
  {
    id: 'mt4',
    name: 'MetaTrader 4',
    short: 'MT4',
    path: '/sync/mt4',
    kind: 'Expert Advisor',
    reads: 'the closed trades in your account history',
    h1: 'MT4 sync: send closed trades to TradeQut automatically',
    shortAnswer:
      'Download the TradeQut Sync Expert Advisor, add https://api.tradequt.com to MetaTrader 4’s WebRequest list, set Account History to All History, paste an API key from Settings → Connections and attach it to any chart. The account then shows in TradeQut as Detected; you connect it, and every closed trade is sent from then on. It only reads history and places no orders.',
    downloads: [
      { file: 'TradeQutSync-MT4.ex4', what: 'The compiled Expert Advisor. This is the file you install.' },
      { file: 'TradeQutSync-MT4.mq4', what: 'The source, so you or your broker can read exactly what it does.' },
    ],
    installSteps: [
      'In MetaTrader 4 choose File → Open Data Folder, open the MQL4 folder and then Experts, and copy TradeQutSync-MT4.ex4 into it.',
      'In the Navigator, right-click Expert Advisors and choose Refresh. TradeQutSync appears in the list.',
      'Choose Tools → Options → Expert Advisors, tick Allow WebRequest for listed URL, and add https://api.tradequt.com to the list. MetaTrader blocks every web address that is not on this list.',
      'Open the Terminal window (Ctrl+T), click the Account History tab, right-click inside it and choose All History. MT4 only lets an Expert Advisor see the history that tab is showing.',
    ],
    runSteps: [
      'Drag TradeQutSync from the Navigator onto any chart. The symbol does not matter; it reads the whole account.',
      'On the Inputs tab, paste your key into ApiKey. Leave BaseUrl as it is.',
      'Press OK. The chart’s status text shows the state, the bound account name, the last sync time and how many trades were sent.',
    ],
    limits: [
      'Set Account History to All History before you connect, and again if you restart with a different setting. With Last Month selected, the add-on sees one month and nothing older.',
      'It sends buy and sell trades only. Balance, deposit, credit and pending-order rows are not trades and are left out.',
      'It runs only while the desktop terminal is open and logged in. The add-on lives on a chart, so closing that chart stops it.',
      'It takes the chart’s one Expert Advisor slot. If you run a trading EA on every chart, open a spare chart for this one.',
    ],
    troubleshooting: [
      ['The chart says “WebRequest blocked” with error 4060', 'MetaQuotes documents 4060 for a WebRequest call from the wrong kind of program: an indicator cannot call it, an Expert Advisor can. Check that you attached TradeQutSync from the Expert Advisors list, then check that https://api.tradequt.com is on the allowed list exactly as written, with https:// and no trailing path. MetaQuotes does not say which code an address missing from the list returns, so treat 4060 as either cause.'],
      ['Old trades are missing', 'Account History is probably not set to All History. Change it, wait a minute, then in Settings → Connections ask for a backfill from the date you want.'],
      ['A trade closed in two parts shows as two trades', 'MT4 lists each closed ticket as its own row, and the add-on sends the same rows the Detailed Report has, one per closed ticket. How a broker numbers the leftover part of a partly closed order differs, and TradeQut shows what MT4 lists.'],
    ],
    faq: [
      {
        question: 'Does the MT4 add-on place or change orders?',
        answer:
          'No. It has no order functions at all, only calls that read account history, and the source file is on this page so you can check. TradeQut never asks for your MetaTrader login or investor password; the add-on runs inside your own terminal.',
      },
      {
        question: 'I already imported a Detailed Report. Will sync double my trades?',
        answer:
          'No. An imported report and the add-on name a trade the same way, by its MT4 ticket, so a trade that is already in TradeQut is skipped. A trade you deleted does not come back either; a later file import shows it as Deleted earlier and leaves it unticked.',
      },
      {
        question: 'Should I use MT4 sync or the report import?',
        answer:
          'Sync saves you saving a report every week. The report is still the better start for years of old history, and it needs nothing installed. You can use both: trades that are already saved are skipped.',
      },
      {
        question: 'Does it work with a prop firm MT4 account?',
        answer:
          'It works wherever you can attach an Expert Advisor. Whether you may is your firm’s rule, not TradeQut’s, so read the firm’s terms on EAs and third-party tools before you attach it. If the answer is no, importing a Detailed Report needs nothing installed.',
      },
      keyAdvice,
      wrongInstance('on its own terminal'),
    ],
    sources: [SHARED_SOURCES.mql4],
  },
  {
    id: 'ctrader',
    name: 'cTrader',
    short: 'cTrader',
    path: '/sync/ctrader',
    kind: 'cBot',
    reads: 'the closed positions in your cTrader history',
    h1: 'cTrader sync: send closed trades to TradeQut automatically',
    shortAnswer:
      'Download the TradeQut Sync cBot, open the .algo file in cTrader, run it locally (not in the cloud) on your account, and paste an API key from Settings → Connections into its API key parameter. The account then shows in TradeQut as Detected; you connect it, and every closed position is sent from then on. It only reads history and places no orders.',
    downloads: [
      { file: 'TradeQutSync-cTrader.algo', what: 'The cBot. This is the file you install.' },
      { file: 'TradeQutSync-cTrader.cs', what: 'The source, so you or your broker can read exactly what it does.' },
    ],
    installSteps: [
      'Double-click TradeQutSync-cTrader.algo. It opens in cTrader and the start window appears.',
      'Choose to run the cBot locally. Do not choose the cloud: cTrader’s cloud servers do not send HTTP requests from a cBot, so nothing would reach TradeQut.',
      'Select the trading account you want to sync. The symbol and period do not matter.',
    ],
    runSteps: [
      'Expand Advanced parameters and paste your key into API key. Leave Base URL as it is.',
      'Press Start cBot. The status text on the chart shows the state, the bound account name, the last sync time and how many trades were sent.',
    ],
    limits: [
      'It runs only while cTrader is open on your computer or a VPS. Closing cTrader stops it, and the next start sends the last seven days.',
      'It runs for one account at a time. For a second cTrader account, start a second instance with that account selected.',
      'cTrader gives one history row for each closing deal. A position closed in parts is added up into one trade before it is sent, and a position that is still open is not sent.',
      'cTrader’s history has no stop loss or take profit, so synced trades arrive without them. Add the stop in TradeQut if you want R multiples.',
      'For trades from before you started the cBot, import the account statement: export it from cTrader as CSV for the period you want. TradeQut reads the Deals table, with quantities in lots and the time zone from the statement’s header. A statement lists deals, not position numbers, so a trade the cBot also sent is not matched by number: a statement trade that looks like one the cBot saved starts unticked as a Possible duplicate, and a cBot trade that looks like an imported one waits in Needs review.',
    ],
    troubleshooting: [
      ['Nothing reaches TradeQut and the cBot is running in the cloud', 'Stop it and start it again as a local instance. cTrader documents that a cBot on its cloud servers sends no HTTP requests.'],
    ],
    faq: [
      {
        question: 'Does the cTrader cBot place or change orders?',
        answer:
          'No. It has no order functions at all, only calls that read your history, and the source file is on this page so you can check. TradeQut never asks for your cTrader login; the cBot runs inside your own cTrader.',
      },
      {
        question: 'Why can’t it run in the cloud?',
        answer:
          'cTrader’s cloud servers do not send HTTP requests from a cBot, which is documented in cTrader’s cloud requirements. The cBot has to run in cTrader on your computer or on a VPS you control.',
      },
      {
        question: 'How far back does it go?',
        answer:
          'When you connect the account you choose: all history, the last 30 days, from your last imported trade, or from a date. After that it re-checks the last seven days every minute.',
      },
      {
        question: 'Does it work with a prop firm cTrader account?',
        answer:
          'It works wherever you can run a cBot. Some firms do not allow cBots or third-party tools on their cTrader accounts, so read the firm’s terms before you start it. If the answer is no, the account statement can be imported instead.',
      },
      keyAdvice,
      wrongInstance('in its own cTrader'),
    ],
    sources: [
      { label: 'cTrader Algo: Install algos', url: 'https://help.ctrader.com/ctrader-algo/how-tos/all-algos/install-algos/', checked: '2026-12-06' },
      { label: 'cTrader Algo: cBot cloud requirements', url: 'https://help.ctrader.com/ctrader-algo/documentation/cbots/cloud-requirements/', checked: '2026-12-06' },
    ],
  },
  {
    id: 'quantower',
    name: 'Quantower',
    short: 'Quantower',
    path: '/sync/quantower',
    kind: 'plugin',
    reads: 'the fills of the connection Quantower is logged in to',
    h1: 'Quantower sync: send your fills to TradeQut automatically',
    shortAnswer:
      'Download the TradeQut Sync package for Quantower, copy it into Quantower as the README in the zip describes, and paste an API key from Settings → Connections. The connection you are logged in to then shows in TradeQut as Detected; you connect it, and each fill is sent as it happens. TradeQut pairs the fills into trades. It only reads and places no orders.',
    downloads: [{ file: 'TradeQutSync-Quantower.zip', what: 'The Quantower package, with a README for the install folder and the source.' }],
    installSteps: [
      'Unzip TradeQutSync-Quantower.zip. The README inside names the Quantower folder each file goes in.',
      'Copy the files there and restart Quantower so it loads them.',
      'Log in to the connection you want to sync (your broker or data feed), the way you normally do.',
    ],
    runSteps: [
      'Start TradeQut Sync from Quantower as the README describes, and paste your key into its ApiKey setting. Leave BaseUrl as it is.',
      'Leave Quantower running. The add-on’s panel shows the state, the bound account name, the last sync time and how many fills were sent.',
    ],
    limits: [
      'It sends fills, not finished trades. TradeQut keeps a position’s opening fills until it is flat again, then saves the whole trade. A trade held overnight appears the next day it closes.',
      'It runs only while Quantower is open and the connection is logged in. After a restart it asks Quantower for the trades it missed, as far back as that connection provides them.',
      'How much history a connection returns depends on the broker or feed. Zerodha, Dhan and Angel One connections in Quantower return only today’s tradebook, so sync reaches back only to the day you first connected Quantower. Import older trades from your broker’s tradebook file.',
      'For older futures trades, export the Trades panel: in Quantower open the Trades panel (Portfolio), set the date range, right-click the grid and choose Export to CSV, then import the file in TradeQut. TradeQut reads the Trades export, not the Orders history, and only futures rows; other symbol types are skipped. A trade the add-on also sent is not matched by number: in the import it starts unticked as a Possible duplicate, and an add-on trade that looks like an imported one waits in Needs review.',
      'Where a connection gives little history, fills that happened while Quantower was closed may never be sent; import a file for those.',
      'A closing fill with no opening fill on record cannot make a whole trade. It is listed in Needs review instead of being saved as half a trade.',
    ],
    troubleshooting: [
      ['The panel shows nothing after the restart', 'The files are probably in the wrong folder. Re-read the README in the zip for the exact path for your Quantower version and install type.'],
      ['A closed trade is missing', 'Check Settings → Connections for Needs review. A trade with no opening fill on record, or one that looks like a trade you already have, waits there for you to keep or discard it.'],
    ],
    faq: [
      {
        question: 'Does the Quantower add-on place or change orders?',
        answer:
          'No. It only reads trades and sends them to TradeQut. TradeQut never asks for your broker login; the add-on runs inside your own Quantower.',
      },
      {
        question: 'Which brokers does it work with?',
        answer:
          'Whichever connection you are logged in to, because it reads the trades Quantower itself shows. It sends the connection’s broker name and account so each one is its own connection in TradeQut. A broker that gives Quantower little history will give TradeQut little history too.',
      },
      {
        question: 'Why does a trade show up only after I close the whole position?',
        answer:
          'The add-on sends fills, and TradeQut builds a trade from a position’s opening fills to the fill that takes it flat. Scaling in and out stays one trade. A position still open is not shown as a trade.',
      },
      {
        question: 'How do I get trades from before I connected Quantower?',
        answer:
          'For futures, import the Trades export from Quantower’s Trades panel. For Zerodha, Dhan and Angel One connections, import your broker’s tradebook file instead: those connections return only today’s tradebook, so the add-on can send trades only from the day Quantower was first connected. Other connections return as much history as the broker gives Quantower.',
      },
      keyAdvice,
      wrongInstance('in its own Quantower'),
    ],
    sources: [{ label: 'Quantower help: Access to trading portfolio', url: 'https://help.quantower.com/quantower/quantower-algo/access-to-trading-portfolio', checked: '2026-12-06' }],
  },
  {
    id: 'ninjatrader',
    name: 'NinjaTrader 8',
    short: 'NinjaTrader',
    path: '/sync/ninjatrader',
    kind: 'add-on',
    reads: 'the executions of your accounts as they happen',
    h1: 'NinjaTrader 8 sync: send your fills to TradeQut automatically',
    shortAnswer:
      'Download the TradeQut Sync add-on for NinjaTrader 8, import it from the Control Center with Tools → Import → NinjaScript, and paste an API key from Settings → Connections. Each account then shows in TradeQut as Detected; you connect it, and each execution is sent as it happens. TradeQut pairs the fills into trades. It only reads and places no orders.',
    downloads: [{ file: 'TradeQutSync-NinjaTrader8.zip', what: 'The NinjaScript archive. Import it as it is; do not unzip it.' }],
    installSteps: [
      'In the Control Center choose Tools → Import → NinjaScript.',
      'Select TradeQutSync-NinjaTrader8.zip and press Import. Import only archives from sources you trust; this one has its source inside so you can read it.',
      'Restart NinjaTrader if it asks you to.',
    ],
    runSteps: [
      'Open the TradeQut Sync window from the Control Center and paste your key into ApiKey. Leave BaseUrl as it is.',
      'Leave NinjaTrader running. The window shows the state, the bound account name, the last sync time and how many fills were sent.',
    ],
    limits: [
      'It sees executions live only. NinjaTrader documents no supported way to read older executions, so trades from before you installed the add-on, or made while NinjaTrader was closed, are not sent.',
      'For older trades, export your fills and import the file: in the Control Center choose New → Trade Performance, set Display to Executions, set the dates, press Generate, then right-click the grid and choose Export to save a CSV. The Executions tab of the Control Center exports the same fills. TradeQut matches these fills to the ones the add-on sent by Execution ID, so nothing doubles.',
      'The Trades export (Display: Trades) also imports. It has no IDs, so a trade the add-on also sent starts unticked as a Possible duplicate, and an add-on trade that looks like an imported one waits in Needs review. NinjaTrader files carry no time zone, so TradeQut warns about the times, and only futures are read; other instruments are skipped with a warning.',
      'It sends fills, not finished trades. TradeQut keeps a position’s opening fills until it is flat again, then saves the whole trade.',
      'It runs only while NinjaTrader is open and connected.',
    ],
    troubleshooting: [
      ['Import says the archive failed or has compile errors', 'Open the NinjaScript Editor from the New menu and read the first error. Send us the error text and your NinjaTrader version through the contact page.'],
      ['Today’s trades arrive but yesterday’s do not', 'That is how NinjaTrader exposes executions: the add-on sees them as they happen. Import the Executions export for anything earlier.'],
    ],
    faq: [
      {
        question: 'Does the NinjaTrader add-on place or change orders?',
        answer:
          'No. It only reads executions and sends them to TradeQut. TradeQut never asks for your broker login; the add-on runs inside your own NinjaTrader.',
      },
      {
        question: 'Why only live trades?',
        answer:
          'NinjaTrader’s own help says there is no supported method to retrieve historical executions from its local database. The add-on therefore listens to executions as they come in, and a file export covers the past.',
      },
      {
        question: 'Does it work with a simulated account?',
        answer:
          'It sends executions from any account NinjaTrader shows, a simulated one included, and each account is its own connection in TradeQut. Connect only the ones you want; press Ignore for the rest.',
      },
      keyAdvice,
      wrongInstance('in its own NinjaTrader'),
    ],
    sources: [{ label: 'NinjaTrader 8 help: Importing NinjaScript', url: 'https://static.ninjatrader.com/support/helpGuides/nt8/import.htm', checked: '2026-12-06' }],
  },
];

export function getSyncPlatform(id: SyncPlatform['id']): SyncPlatform {
  const p = SYNC_PLATFORMS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown sync platform ${id}`);
  return p;
}

/** Platforms with no add-on: each gets an "Import a file" card on /sync. */
export interface FileImportCard {
  name: string;
  /** Why there is no add-on, in one sentence. */
  why: string;
  steps: string[];
  /** Where the steps came from, for the card's footnote. */
  basis: string;
}

export const FILE_IMPORT_CARDS: FileImportCard[] = [
  {
    name: 'MotiveWave',
    why: 'An add-on inside MotiveWave sees the fills of its own strategy, not the trades you place by hand.',
    steps: ['Open the Trades panel and export your trades as a CSV file.', 'Import the file in TradeQut as Other CSV and match the columns.'],
    basis: 'Export steps are as other journals describe them; check MotiveWave’s own help for your version.',
  },
  {
    name: 'DeepCharts',
    why: 'DeepCharts offers no way for a third-party add-on to read your fills.',
    steps: ['DeepCharts journals every trade itself. Use its export to CSV.', 'Import the file in TradeQut as Other CSV and match the columns.'],
    basis: 'The CSV export is described on the Optimus Futures DeepCharts page.',
  },
  {
    name: 'TradingView',
    why: 'A TradingView script cannot read your real fills, only the simulated trades of a strategy on the chart.',
    steps: [
      'In the Trading Panel open the History tab and show the Fill price, Status, Closing time and Order ID columns (all boxes in the column menu).',
      'From the logo menu choose Export data, then History, then Export, and import the Order history CSV in TradeQut.',
    ],
    basis: 'TradeQut reads the paper trading Order history, futures only, and only filled orders. TradingView gives no entry or exit flag, so the first trades of a file that starts in the middle of a position can be wrong. For other accounts, use Other CSV.',
  },
  {
    name: 'Match-Trader',
    why: 'TradeQut has no add-on for Match-Trader.',
    steps: ['If your platform or firm gives a trade history download, import it as Other CSV.', 'If it does not, import screenshots of the trade list.'],
    basis: 'No Match-Trader export format is built into TradeQut yet.',
  },
  {
    name: 'DXtrade',
    why: 'TradeQut has no add-on for DXtrade.',
    steps: ['If your platform or firm gives a trade history download, import it as Other CSV.', 'If it does not, import screenshots of the trade list.'],
    basis: 'No DXtrade export format is built into TradeQut yet.',
  },
  {
    name: 'TradeLocker',
    why: 'TradeQut has no add-on for TradeLocker.',
    steps: ['If your platform or firm gives a trade history download, import it as Other CSV.', 'If it does not, import screenshots of the trade list.'],
    basis: 'No TradeLocker export format is built into TradeQut yet.',
  },
];

/**
 * Platforms TradeQut pulls from with a token the user pastes in Settings → Connections (CONTRACT section 11): no add-on, no API key.
 * Cadence and plan rules are the contract's section 11.5; change both together.
 */
export interface PullPlatform {
  id: 'dhan' | 'ibkr' | 'oanda';
  name: string;
  short: string;
  path: string;
  h1: string;
  shortAnswer: string;
  /** What TradeQut fetches, as a paragraph. */
  fetches: string;
  /** Steps at the broker, before anything is pasted. */
  tokenSteps: string[];
  /** What goes in the connect form, as the end of "Paste ...". */
  paste: string;
  /** When TradeQut polls. */
  cadence: string;
  limits: string[];
  /** Problems specific to this broker, after the shared rows. */
  troubleshooting: [string, string][];
  faq: FaqItem[];
}

export const PULL_PLATFORMS: PullPlatform[] = [
  {
    id: 'dhan',
    name: 'Dhan',
    short: 'Dhan',
    path: '/sync/dhan',
    h1: 'Dhan sync: bring your Dhan trades into TradeQut with a token',
    shortAnswer:
      'Paste your Dhan client ID and access token in Settings → Connections, choose a TradeQut account and how much history to bring in, and TradeQut fetches your Dhan trades itself, every 15 minutes while the market is open. Nothing is installed and there is no TradeQut API key. Connecting works on any plan; the fetching needs Pro or the free trial.',
    fetches:
      'TradeQut fetches your Dhan fills, each buy or sell execution, and pairs them into trades. It asks Dhan with the token you pasted and never needs your Dhan password. Each connection is one Dhan account, identified by its client ID.',
    tokenSteps: ['Sign in at web.dhan.co and open My Profile.', 'Open DhanHQ Trading APIs. Your client ID and your access token come from there.', 'Copy both. You paste them into TradeQut in the next section.'],
    paste: 'your Dhan client ID and the access token',
    cadence:
      'Every 15 minutes from 09:15 to 15:30 IST on weekdays, and once more after the close at 15:45 IST. So a trade you close at 11:00 shows up within about 15 minutes, and the last trades of the day arrive at 15:45.',
    limits: [
      'Dhan access tokens expire. Connections shows the date the token is valid until, and TradeQut asks Dhan to renew it about 12 hours before it ends. If Dhan does not renew it or refuses the token, Connections shows Paste a new token and polling stops until you do.',
      'If you also import the Global Transaction Report, import it only for days before the first pull. That report is one row of day totals per contract, dated midnight, so a day that was both imported from it and pulled can be counted twice.',
      'Zerodha, Upstox, Angel One and Groww have no sync. Those still import by file.',
    ],
    troubleshooting: [
      ['Connect says the broker rejected the token', 'Copy the client ID and the access token again from DhanHQ Trading APIs and paste both.'],
    ],
    faq: [
      {
        question: 'Do I still need to import the Dhan report?',
        answer:
          'Not for days a pull covers. For older days, import the Global Transaction Report from Dhan, and only for days before the first pull, so no day is counted twice.',
      },
      {
        question: 'Does TradeQut place orders with the token?',
        answer:
          'No. TradeQut only fetches your trades with it. The token comes from Dhan, so keep it private and revoke it at Dhan if it leaks. In TradeQut it is stored encrypted, never shown again after you paste it, and deleted when you press Disconnect.',
      },
      {
        question: 'Is Dhan the only Indian broker that syncs?',
        answer: 'Yes, today. Zerodha, Upstox, Angel One and Groww still import by file.',
      },
    ],
  },
  {
    id: 'ibkr',
    name: 'Interactive Brokers',
    short: 'IBKR',
    path: '/sync/ibkr',
    h1: 'Interactive Brokers sync: bring your IBKR trades into TradeQut',
    shortAnswer:
      'Make a Flex Query in Interactive Brokers with the Trades section at Execution level of detail, turn on the Flex Web Service, and paste its token, the query ID and your account ID in Settings → Connections. TradeQut then fetches your executions once a day. Nothing is installed and there is no TradeQut API key. Connecting works on any plan; the fetching needs Pro or the free trial.',
    fetches:
      'TradeQut fetches your executions, each fill with its commission, through IBKR’s Flex Web Service and pairs them into trades. A Flex statement is built after the US trading day, so trades arrive once a day, not as they happen.',
    tokenSteps: [
      'Sign in to IBKR Client Portal and open Performance & Reports, then Flex Queries.',
      'Create a Flex Query. Include the Trades section and choose Execution as the level of detail. Save it and note its query ID, a number.',
      'Enable the Flex Web Service and copy its token. You choose in IBKR how long the token lasts.',
      'Have your IBKR account ID ready, for example U1234567.',
    ],
    paste: 'the Flex token, the query ID and your IBKR account ID',
    cadence: 'Once a day at 09:30 UTC (3:00 pm IST), after IBKR has built the statement for the US day.',
    limits: [
      'You type the account ID yourself, because a Flex token and query ID do not say which account they belong to. TradeQut upper-cases it.',
      'The query needs the Trades section at Execution level of detail.',
      'IBKR’s commission on each fill is used as the trade’s fee when it is above zero.',
      'A US stock short that stays open across midnight IST arrives in Needs review instead of being saved as a trade: the pairing treats a stock sell from flat as unmatched, as the Indian cash-market rule does.',
      'The token lasts as long as you set it to in IBKR. When it ends, Connections shows Paste a new token.',
    ],
    troubleshooting: [
      ['Connect says the broker rejected the token', 'Check the Flex Web Service token and the query ID, and that the query is saved. Then paste both again.'],
      ['Today’s trades are not there yet', 'IBKR builds the statement after the US day and TradeQut fetches it once a day at 09:30 UTC. Check again after that.'],
    ],
    faq: [
      {
        question: 'Why does TradeQut ask for my IBKR account ID?',
        answer: 'A Flex token and query ID do not name an account, so you type it. It is how TradeQut tells your IBKR accounts apart, one connection for each.',
      },
      {
        question: 'Can I see trades as they happen?',
        answer: 'No. IBKR builds the statement after the US day, so TradeQut fetches once a day, at 09:30 UTC.',
      },
      {
        question: 'Does TradeQut place orders or see my IBKR password?',
        answer: 'No. It only fetches your executions with the Flex token. The token is stored encrypted, never shown again after you paste it, and deleted when you press Disconnect.',
      },
    ],
  },
  {
    id: 'oanda',
    name: 'OANDA',
    short: 'OANDA',
    path: '/sync/oanda',
    h1: 'OANDA sync: bring your OANDA trades into TradeQut with a token',
    shortAnswer:
      'Paste an OANDA API token and say whether the account is practice or live in Settings → Connections, choose a TradeQut account and how much history to bring in, and TradeQut fetches your closed positions every 15 minutes, all week. Nothing is installed and there is no TradeQut API key. Connecting works on any plan; the fetching needs Pro or the free trial.',
    fetches:
      'TradeQut fetches your closed positions from OANDA, one for each closing fill, with OANDA’s own realised profit and the financing recorded as swap. Forex sizes are in lots (one lot is 100,000 units) and other instruments in units.',
    tokenSteps: ['Sign in to your OANDA account for the environment you trade in, practice or live, open My Services → Manage API Access, accept the API terms and generate a personal access token. OANDA shows it once, so copy it then; it does not expire.', 'Note your account ID, for example 101-001-1234567-001, if your token can reach more than one account.'],
    paste: 'the token and choose practice or live',
    cadence: 'Every 15 minutes, all week.',
    limits: [
      'Practice and live accounts are separate connections, one for each OANDA account.',
      'If the token can reach more than one account and you do not enter an account ID, TradeQut shows the list and you pick one.',
      'OANDA tokens do not expire, so Connections asks for a new one only if OANDA refuses the saved token, for example after you revoke it.',
    ],
    troubleshooting: [
      ['Connect says the broker rejected the token', 'Check that you chose the environment the token belongs to, practice or live, and paste the token again.'],
      ['Connect asks which account', 'The token can reach several OANDA accounts. Pick one from the list; connect again for the others.'],
    ],
    faq: [
      {
        question: 'Does it work with practice accounts?',
        answer: 'Yes. Choose practice when you connect. A practice account and a live account are separate connections.',
      },
      {
        question: 'Does TradeQut place orders or see my OANDA password?',
        answer: 'No. It only fetches your trades with the token you paste. The token is stored encrypted, never shown again after you paste it, and deleted when you press Disconnect.',
      },
      {
        question: 'How are sizes recorded?',
        answer: 'Forex in lots, where one lot is 100,000 units, and other instruments in units. Each closing fill is its own position, with OANDA’s realised profit and the financing as swap.',
      },
    ],
  },
];

export function getPullPlatform(id: PullPlatform['id']): PullPlatform {
  const p = PULL_PLATFORMS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown pull platform: ${id}`);
  return p;
}

/**
 * Rithmic (CONTRACT section 12): TradeQut logs in to the user's Rithmic account, so it has its own guide instead of the token page.
 * `comingSoon` stays true until Rithmic conformance has passed and the owner has released it (CONTRACT 12.1); then the guide and the /sync row lose the notice.
 */
export const RITHMIC_GUIDE = {
  comingSoon: true,
  name: 'Rithmic',
  path: '/sync/rithmic',
  h1: 'Rithmic sync: bring your Rithmic trades into TradeQut',
  shortAnswer:
    'Coming soon. With Rithmic sync you enter the username and password of your Rithmic login in Settings → Connections, choose your system (a broker or a prop firm, for example Apex, Bulenox or LucidTrading) and a TradeQut account, and TradeQut fetches your fills from Rithmic itself, once each weekday after the 16:00 CT close. It covers any platform that trades through a Rithmic account, such as MotiveWave, Quantower, NinjaTrader and R|Trader Pro. Nothing is installed. Your broker or prop firm must allow API access, and TradeQut logging in can disconnect your trading platform, so read the session warning below. Until it is live, import a file.',
  covers:
    'TradeQut logs in to Rithmic from its server, the same system your trading platform connects to, and reads the fills of one account. Because it asks Rithmic and not your platform, it works for MotiveWave, Quantower, NinjaTrader, R|Trader Pro and any other platform routed through Rithmic, including the accounts of prop firms. Each Rithmic account is its own connection, so a login that holds several accounts is connected once for each. TradeQut pairs the fills into trades.',
  needs: [
    'The username and password you use to log in to your trading platform.',
    'Your Rithmic system. Each broker and prop firm has its own, for example LucidTrading; TradeQut lists the systems and you search for yours.',
    'The connect point your broker or prop firm gives for Rithmic, for example Chicago. Ask them if you are not sure.',
    'API access enabled for that login. TradeQut connects the way other API tools do (Rithmic’s R|Protocol), and a broker or prop firm that has not allowed it refuses the login. Ask them to enable R|Protocol API access.',
  ],
  cadence:
    'Once each weekday, shortly after the 16:00 CT close, at a time spread across accounts so that several accounts of one login do not log in together. Sync now in Connections asks for a check at the next 15-minute step, and is refused when the connection was checked less than 5 minutes ago.',
  limits: [
    'Only futures fills are read; option, spread and stock fills are rejected. Each fill is priced with the point value Rithmic reports for its contract. A fill whose point value neither Rithmic nor TradeQut knows is rejected and named in the connection’s Last error, never saved with a wrong profit.',
    'One source for each Rithmic account. If a Quantower or NinjaTrader add-on already syncs the same Rithmic account, connecting Rithmic sync is refused until you disconnect the add-on’s connection, and the add-on is refused the other way round. Both would report the same fills and fill Needs review with possible duplicates.',
    'The fee of a fill is the commission rate Rithmic reports for that product times the quantity. Where Rithmic gives no rate, the fee stays 0.',
    'Some prop-firm systems return no fill history. For those days TradeQut reads Rithmic’s order history instead.',
  ],
  troubleshooting: [
    ['Connect says Rithmic rejected the username or password', 'Check them in your trading platform and check that you chose the system your broker or prop firm gave you.'],
    ['Connect says Rithmic refused API access', 'Ask your broker or prop firm to enable R|Protocol API access for the login.'],
    ['My trading platform was disconnected after a sync', 'Your broker or prop firm allows one session for the login and TradeQut’s login took it. Press Disconnect in Connections to stop TradeQut logging in, and use Sync now only when you are not in a trade.'],
    ['Connect says the account already syncs through another connection', 'Disconnect the connection or add-on that holds it, then connect again.'],
  ] as [string, string][],
  faq: [
    {
      question: 'Which platforms does Rithmic sync cover?',
      answer:
        'Any platform whose trades go through a Rithmic account: MotiveWave, Quantower, NinjaTrader, R|Trader Pro and others. TradeQut asks Rithmic, so it does not matter which platform placed the order. Accounts at Tradovate, ProjectX or CQG are not Rithmic accounts and are not covered.',
    },
    {
      question: 'Does it work for prop-firm accounts?',
      answer:
        'Where the firm trades on Rithmic, yes: choose the firm by its system name, for example LucidTrading. Check your firm’s rules on third-party tools and API access first, because the firm decides what its rules allow, and the firm must enable API access for your login.',
    },
    {
      question: 'Does TradeQut place or change orders?',
      answer: 'No. It logs in to read your account list and fill history, and sends no order.',
    },
    {
      question: 'Is it safe to give TradeQut my Rithmic password?',
      answer:
        'It is the login you trade with, so decide for yourself. TradeQut stores it encrypted, never shows it again and deletes it when you press Disconnect. If you would rather not share it, import a file instead.',
    },
    {
      question: 'Will it log out my trading platform?',
      answer:
        'It can. If your broker or prop firm allows only one session for the login, TradeQut’s login can take it and your platform is disconnected until it logs in again. Scheduled syncs run after the 16:00 CT close. Use Sync now only when you are not in a trade.',
    },
    {
      question: 'How do I get trades from before I connected?',
      answer: 'Choose how much history to bring in when you connect. For anything Rithmic no longer returns, export a file from your platform and import it.',
    },
  ] as FaqItem[],
};
