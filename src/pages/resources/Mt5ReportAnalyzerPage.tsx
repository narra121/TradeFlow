import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ContentPageShell } from '@/components/content/ContentPageShell';
import { CalcLayout, LiveResult } from '@/components/content/calculator';
import { A, Crumbs, Disclaimer, Faq, H2, H3, OL, P, ScenarioNote, ShortAnswer, SignupCta, Sources, Table, UL } from '@/content/components/ArticleParts';
import { RBI_SOURCES, RbiAlertNote } from '@/content/components/RbiAlertNote';
import { getMetaTraderPage, type MetaTraderPage } from '@/content/forex-platforms';
import { TRIAL_DAYS, type FaqItem } from '@/content/product-facts';
import { calculatorSchema } from '@/config/seo';
import { MONTHS_SHORT, formatCount, formatMoney, formatPercent, formatProfitFactor } from '@/lib/format';
import { FileFormatError, IMPORT_MAX_BYTES, IMPORT_MAX_TRADES, MAX_FILE_BYTES, readReport, type Report } from '@/lib/import-preview/readReport';
import { SAMPLE_REPORT } from '@/lib/import-preview/sample';
import { reportStats, type Segment } from '@/lib/import-preview/stats';
import { cn } from '@/lib/utils';

const PATH = '/resources/mt5-report-analyzer';
const NAME = 'MT4 and MT5 trade history analyzer';
const TITLE = 'MT5 Trade History Analyzer: Free Report Stats | TradeQut';
const DESCRIPTION =
  'Free MT4 and MT5 trade history analyzer: drop a MetaTrader report for win rate, profit factor, expectancy, drawdown and results by symbol, weekday and hour.';

const mt4 = getMetaTraderPage('mt4');
const mt5 = getMetaTraderPage('mt5');
const megabytes = (bytes: number) => `${bytes / (1024 * 1024)} MB`;
const TOOL_LIMIT = megabytes(MAX_FILE_BYTES);
const IMPORT_LIMIT = megabytes(IMPORT_MAX_BYTES);
const SYMBOL_ROWS = 20;
const TRIAL = `${TRIAL_DAYS}-day free trial with every Pro feature, no card.`;

/** The last export step of each platform is about TradeQut's Import page; the ones before it happen in the terminal. */
const terminalSteps = (m: MetaTraderPage) => m.exportSteps.slice(0, -1);

const FAQ: FaqItem[] = [
  {
    question: 'Is the MT5 trade history analyzer free?',
    answer: `Yes. It needs no account, sign-up or payment: choose a MetaTrader 4 or MetaTrader 5 report and the statistics appear on this page. It is a free tool from TradeQut, a trading journal; the journal itself starts with a ${TRIAL_DAYS}-day free trial.`,
  },
  {
    question: 'Is my trading history uploaded anywhere?',
    answer:
      'No. The report is read by code running in your browser tab. It is not sent to TradeQut or to anyone else, and the results are not stored: reloading or closing the page discards them.',
  },
  {
    question: 'Which MetaTrader files does it read?',
    answer: `The MT4 report saved from the Account History tab (HTML, .htm) and the MT5 history report saved from the Toolbox History tab (HTML or XLSX), up to ${TOOL_LIMIT}, from a terminal set to English. CSV files, PDFs and screenshots are not read.`,
  },
  {
    question: 'Why does the net P&L differ from the Profit column in MetaTrader?',
    answer:
      'MetaTrader lists profit, commission and swap in separate columns. This page adds the commission, the swap and (in MT4) the taxes of each trade to its profit, so a trade that paid more in costs than it earned counts as a loss. Deposits, withdrawals, credit and open positions are left out.',
  },
  {
    question: 'Why are the hours different from my local time?',
    answer:
      'A MetaTrader report writes every time on the broker’s server clock, not on yours and not in UTC. The weekday and hour tables use those times as written. Your broker’s help pages state its server time zone, which tells you how far to shift the hours.',
  },
  {
    question: 'Can I keep the results as a trading journal?',
    answer: `Yes. TradeQut imports the same MT4 or MT5 report (up to ${IMPORT_LIMIT} a file), keeps each closed trade with its commission and swap, and lets you add the setup, a session tag, mistakes, the rules a trade broke and notes. It starts with a ${TRIAL_DAYS}-day free trial with every Pro feature and no card.`,
  },
];

type State =
  | { status: 'idle' }
  | { status: 'reading' }
  | { status: 'error'; message: string }
  /** `fitsImport`: the file is within what the journal's Import page accepts. */
  | { status: 'done'; report: Report; sample: boolean; fitsImport: boolean };

/** `2026-04-07` → `7 Apr 2026`. */
const dayText = (day: string) => `${Number(day.slice(8, 10))} ${MONTHS_SHORT[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
const tone = (value: number | null) => (value !== null && value > 0 ? 'text-profit' : value !== null && value < 0 ? 'text-loss' : 'text-foreground');
const num = (text: string, className?: string) => <span className={cn('num', className)}>{text}</span>;

function Stat({ label, value, className, note }: { label: string; value: string; className?: string; note?: string }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn('num text-base font-semibold', className ?? 'text-foreground')}>{value}</dd>
      {note && <dd className="text-xs text-muted-foreground">{note}</dd>}
    </div>
  );
}

export function Mt5ReportAnalyzerPage() {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [over, setOver] = useState(false);
  const latest = useRef(0);

  const done = state.status === 'done' ? state : null;
  const stats = useMemo(() => (done ? reportStats(done.report.trades) : null), [done]);
  const money = (value: number | null, sign = false) => formatMoney(value, done?.report.currency, { sign });

  async function analyse(file: File) {
    const run = ++latest.current;
    setState({ status: 'reading' });
    let next: State;
    try {
      const report = await readReport(file);
      next = { status: 'done', report, sample: false, fitsImport: file.size <= IMPORT_MAX_BYTES && report.trades.length <= IMPORT_MAX_TRADES };
    } catch (e) {
      // A message of our own wording only: nothing from the file is shown or reported.
      next = { status: 'error', message: e instanceof FileFormatError ? e.message : 'This file could not be read. Save the report again from MetaTrader and choose that file.' };
    }
    if (run === latest.current) setState(next);
  }

  function showSample() {
    latest.current++;
    setState({ status: 'done', report: SAMPLE_REPORT, sample: true, fitsImport: true });
  }

  const segmentRows = (rows: Segment[]): ReactNode[][] =>
    rows.map((s) => [
      s.key,
      num(formatCount(s.trades)),
      num(formatPercent(s.winRatePct, 1)),
      num(money(s.net, true), tone(s.net)),
      num(formatProfitFactor(s.profitFactor, s.wins, s.trades)),
    ]);
  const segmentHead = (first: string) => [first, 'Trades', 'Win rate', 'Net P&L', 'Profit factor'];

  const summary =
    state.status === 'reading'
      ? 'Reading the file.'
      : stats && done
        ? `${done.sample ? 'Sample data. ' : ''}${formatCount(stats.trades)} closed trades, net P&L ${money(stats.net, true)}, win rate ${formatPercent(stats.winRatePct, 1)}.`
        : '';

  return (
    <ContentPageShell title={TITLE} description={DESCRIPTION} path={PATH} jsonLd={calculatorSchema(NAME, DESCRIPTION, PATH, FAQ)} maxWidth="max-w-5xl">
      <Crumbs parent={{ path: '/resources', label: 'Resources' }} current={NAME} />
      <h1 className="mb-2 text-[32px] font-semibold leading-tight text-foreground sm:text-[40px]">MT4 and MT5 trade history analyzer</h1>
      <p className="mb-6 text-base text-foreground-soft">
        Drop a MetaTrader history report and see what the closed trades add up to. Free, no sign-up, and the file never leaves your browser.
      </p>

      <div className="max-w-[72ch]">
        <ShortAnswer>
          Choose the MT4 Detailed Report or the MT5 history report and this page works out closed trades, net P&amp;L after commission and swap, win rate,
          profit factor, expectancy, average and largest win and loss, and max drawdown, with tables by symbol, weekday and hour. The file is read in your
          browser and never uploaded. To export it in MetaTrader 5: Toolbox, History, right-click, Report.
        </ShortAnswer>
      </div>

      <CalcLayout
        inputs={
          <>
            <label
              htmlFor="report-file"
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                const file = e.dataTransfer.files[0];
                if (file) void analyse(file);
              }}
              className={cn(
                'flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring',
                over ? 'border-primary bg-primary/5' : 'border-input bg-card hover:bg-secondary',
              )}
            >
              <input
                id="report-file"
                type="file"
                accept=".htm,.html,.xlsx"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  // Cleared so that choosing the same file again is a change.
                  e.target.value = '';
                  if (file) void analyse(file);
                }}
              />
              <span className="text-base font-medium text-foreground">Drop your MT4 or MT5 report here, or choose a file</span>
              <span className="text-sm text-foreground-soft">
                MT4 Detailed Report (.htm) or MT5 history report (.html or .xlsx), up to {TOOL_LIMIT}. It is read in this tab and not uploaded.
              </span>
            </label>
            {state.status === 'error' && (
              <p role="alert" className="text-sm text-error">
                {state.message}
              </p>
            )}
            <div>
              <button
                type="button"
                onClick={showSample}
                className="inline-flex h-10 max-md:h-11 items-center justify-center rounded-md border border-input bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Try with sample data
              </button>
            </div>
          </>
        }
        result={
          <>
            <h2 className="mb-4 text-base font-semibold text-foreground">Result</h2>
            {state.status === 'reading' && <p className="text-sm text-foreground-soft">Reading the file…</p>}
            {(state.status === 'idle' || state.status === 'error') && (
              <p className="text-sm text-foreground-soft">Choose a report, or try the sample, to see the numbers here.</p>
            )}
            {stats && done && (
              <>
                {done.sample && <ScenarioNote>Sample data: invented trades that show the output, not a real account.</ScenarioNote>}
                <p className="mb-4 text-sm text-foreground-soft">
                  MetaTrader {done.report.platform === 'mt4' ? 4 : 5} report, {dayText(stats.from)} to {dayText(stats.to)}. Amounts are in{' '}
                  {done.report.currency ?? 'the account currency of the report'}.
                </p>
                <p className="text-sm text-muted-foreground">Net P&amp;L</p>
                <p className={cn('num mb-4 text-2xl font-semibold', tone(stats.net))}>{money(stats.net, true)}</p>
                <dl className="grid grid-cols-2 gap-4">
                  <Stat
                    label="Closed trades"
                    value={formatCount(stats.trades)}
                    note={`${formatCount(stats.wins)} won, ${formatCount(stats.losses)} lost${stats.trades > stats.wins + stats.losses ? `, ${formatCount(stats.trades - stats.wins - stats.losses)} at 0` : ''}`}
                  />
                  <Stat label="Win rate" value={formatPercent(stats.winRatePct, 1)} />
                  <Stat label="Profit factor" value={formatProfitFactor(stats.profitFactor, stats.wins, stats.trades)} />
                  <Stat label="Expectancy per trade" value={money(stats.expectancy, true)} className={tone(stats.expectancy)} />
                  <Stat label="Average win" value={money(stats.avgWin)} />
                  <Stat label="Average loss" value={money(stats.avgLoss === null ? null : -stats.avgLoss)} />
                  <Stat label="Largest win" value={money(stats.largestWin)} />
                  <Stat label="Largest loss" value={money(stats.largestLoss)} />
                  <Stat label="Max drawdown" value={money(stats.maxDrawdown)} note="Closed trades, from the highest point of cumulative net P&L" />
                </dl>
                {done.report.skipped > 0 && (
                  <p className="mt-4 text-xs text-muted-foreground">
                    {formatCount(done.report.skipped)} rows of the closed-trades table were left out: not a complete trade, or a ticket number already counted.
                  </p>
                )}
              </>
            )}
            <LiveResult text={summary} />
          </>
        }
      />

      {stats && done && (
        <section aria-labelledby="report-tables" className="mb-12 max-w-[72ch]">
          <h2 id="report-tables" className="mb-2 text-2xl font-bold text-foreground">
            Results by symbol, weekday and hour{done.sample ? ' (sample data)' : ''}
          </h2>
          <p className="mb-4 text-sm text-foreground-soft">
            Weekday and hour are those of the moment each trade was opened, on the report&apos;s server clock, not your local time.
          </p>
          <Table
            caption={stats.bySymbol.length > SYMBOL_ROWS ? `By symbol: the ${SYMBOL_ROWS} most traded of ${stats.bySymbol.length}` : 'By symbol, most traded first'}
            head={segmentHead('Symbol')}
            rows={segmentRows(stats.bySymbol.slice(0, SYMBOL_ROWS))}
          />
          <Table caption="By weekday the trade was opened (server time)" head={segmentHead('Weekday')} rows={segmentRows(stats.byWeekday)} />
          <Table caption="By hour the trade was opened (server time)" head={segmentHead('Hour')} rows={segmentRows(stats.byHour)} />

          <div className="signed-out-only mt-6 flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-foreground">
              {done.sample
                ? 'Your own report gets the same breakdown here, and the same file imports into TradeQut as a journal, where Analytics shows what each setup, mistake and broken rule cost.'
                : done.fitsImport
                  ? 'Keep this as a journal: the same file imports into TradeQut, even before you set up a trading account. Tag each trade with its setup and any rule it broke, and Analytics shows what each setup, mistake and broken rule cost.'
                  : `Keep this as a journal: TradeQut imports MetaTrader reports of up to ${IMPORT_LIMIT} and ${formatCount(IMPORT_MAX_TRADES)} trades each, so export this history in shorter date ranges; each trade then takes tags, the rules it broke and your notes.`}{' '}
              {TRIAL}
            </p>
            <Link
              to="/signup?ref=mt5-analyzer"
              className="inline-flex h-10 max-md:h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Import it into TradeQut
            </Link>
          </div>
        </section>
      )}

      <div className="max-w-[72ch]">
        <H2>How to export the report from MetaTrader</H2>
        <H3>MetaTrader 5: the history report</H3>
        <OL>
          {terminalSteps(mt5).map((s) => (
            <li key={s}>{s}</li>
          ))}
          <li>Save the file, then drop it on this page.</li>
        </OL>
        <H3>MetaTrader 4: the Detailed Report</H3>
        <OL>
          {terminalSteps(mt4).map((s) => (
            <li key={s}>{s}</li>
          ))}
          <li>Save the .htm file, then drop it on this page.</li>
        </OL>
        <P>
          The analyzer reads the closed-trades table: <em>Closed Transactions</em> in the MT4 report, <em>Positions</em> in the MT5 report. It finds that
          table by its English column names, so save the report from a terminal set to English. Each column and what it holds is listed on the{' '}
          <A to={mt5.path}>MT5 trading journal</A> and <A to={mt4.path}>MT4 trading journal</A> pages.
        </P>

        <H2>What each number means</H2>
        <Table
          caption="How this page works out each figure"
          head={['Figure', 'How it is worked out']}
          rows={[
            ['Closed trades', 'Buy and sell rows of the closed-trades table. Balance, credit, deposit and withdrawal rows and cancelled pending orders are not trades.'],
            ['Net P&L', 'Profit + commission + swap of every closed trade (and taxes in MT4), in the account currency of the report.'],
            [<A key="wr" to="/glossary/win-rate">Win rate</A>, 'Trades with a net P&L above 0 ÷ all closed trades. A trade that closed at exactly 0 counts as a trade, not as a win.'],
            [<A key="pf" to="/glossary/profit-factor">Profit factor</A>, 'Sum of the winning trades ÷ sum of the losing trades, both net. Shown as ∞ when no trade lost.'],
            [<A key="ex" to="/glossary/expectancy">Expectancy</A>, 'Net P&L ÷ closed trades: the average result of one trade, in money.'],
            ['Average win and loss', 'Sum of the winning (or losing) trades ÷ their number.'],
            ['Largest win and loss', 'The single trade with the highest and with the lowest net P&L.'],
            [
              <A key="dd" to="/glossary/maximum-drawdown">Max drawdown</A>,
              'Add the trades up in the order they closed, starting from 0. The drawdown is the largest fall of that running total below its own highest point, in money.',
            ],
          ]}
        />
        <P>
          Each figure describes the trades in this one report. A few dozen trades give a wide range around any win rate, so compare periods before reading a
          pattern into one symbol or hour. The <A to="/resources/expectancy-calculator">expectancy calculator</A> shows the break-even win rate for your
          average win and loss.
        </P>

        <H2>Why server time matters</H2>
        <P>
          MetaTrader writes every open and close time on the broker&apos;s server clock. The weekday and hour tables above use those times exactly as written:
          the analyzer does not convert them, because the report does not state the server&apos;s UTC offset. On a server that runs at UTC+2, a trade listed at
          10:00 was opened at 08:00 UTC, and a trade listed at 00:30 on Monday was opened at 22:30 UTC on Sunday.
        </P>
        <P>
          For the same reason this page does not group trades by trading session. Your broker&apos;s help pages give its server time zone; the{' '}
          <A to="/resources/forex-market-hours">forex market hours clock</A> then shows the Sydney, Tokyo, London and New York sessions in any zone, so you can
          tell which server hours fall in which session.
        </P>

        <H2>Your file stays in your browser</H2>
        <P>
          Code running in this browser tab opens and reads the report. The file is not uploaded to TradeQut or to anyone else, nothing from it is stored,
          and reloading or closing the page clears the results. The page does not show the account name or number from the report. To check this, open
          your browser&apos;s developer tools before you choose the file and watch the Network tab: no request carries the file or anything read from it.
        </P>

        <H2>Limits</H2>
        <UL>
          <li>Closed trades only: open positions, pending orders, deposits, withdrawals and credit are ignored.</li>
          <li>
            Drawdown is in money and on closed trades. The starting balance and deposits are not read, so there is no percentage, and a loss that was open
            and later recovered does not show.
          </li>
          <li>Each ticket or position number is counted once, as TradeQut&apos;s import counts it; a second row with the same number is left out.</li>
          <li>Reports from a terminal set to English, in HTML or (MT5) XLSX, up to {TOOL_LIMIT}. XLSX needs a current browser; HTML works in any.</li>
          <li>Times are not converted and no session split is made (see above).</li>
          <li>The figures are not a verified track record: anyone can edit a saved report.</li>
        </UL>
        <P>
          Sites such as <A to="/alternatives/myfxbook">Myfxbook</A> connect to the account with an investor password and keep the statistics up to date. This
          page needs no password and no connection, and reads one saved report at a time. To keep a record across reports, import them into
          TradeQut&apos;s <A to="/forex-trading-journal">forex trading journal</A> and add the setup, tags and notes to each trade.
        </P>
        <RbiAlertNote listed={['MetaTrader']} />

        <Faq items={FAQ} />
        <Sources items={[...mt5.sources, ...mt4.sources, ...RBI_SOURCES]} />
        <Disclaimer>
          TradeQut is not affiliated with MetaQuotes or any broker. Menu names change between MetaTrader builds and brokers; the platform&apos;s own help is the
          reference. Past results in a report say nothing about future results. TradeQut is a journaling and analytics tool, not an investment adviser, and
          nothing here is a recommendation to buy or sell any currency or security.
        </Disclaimer>
        <SignupCta />
      </div>
    </ContentPageShell>
  );
}
