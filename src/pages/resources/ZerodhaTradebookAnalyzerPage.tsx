import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ContentPageShell } from '@/components/content/ContentPageShell';
import { DecimalInput, LiveResult, calcLabelClass, parseDecimal } from '@/components/content/calculator';
import { A, Callout, Crumbs, Disclaimer, Faq, H2, OL, P, ShortAnswer, SignupCta, Sources, Table, UL } from '@/content/components/ArticleParts';
import { TRIAL_DAYS, type FaqItem } from '@/content/product-facts';
import { calculatorSchema } from '@/config/seo';
import { RATES_CHECKED_ON } from '@/lib/charges/foRateHistory';
import { formatCount, formatDateShort, formatDayText, formatMoney, formatPercent, formatPrice, formatProfitFactor, formatQuantity, signOf } from '@/lib/format';
import {
  DEFAULT_BROKERAGE_PER_ORDER,
  FUTURES_BROKERAGE_PCT,
  SEGMENT_LABELS,
  readTradebook,
  summarize,
  type ChargePart,
  type GroupRow,
  type Report,
  type Tradebook,
} from '@/lib/import-preview/zerodhaAnalyze';
import { IMPORT_MAX_BYTES, IMPORT_MAX_TRADES } from '@/lib/import-preview/readReport';
import { FILE_TOO_LARGE, TRADEBOOK_MAX_BYTES } from '@/lib/import-preview/zerodhaDecode';
import { SAMPLE_TRADEBOOK_CSV } from '@/lib/import-preview/zerodhaSample';
import { cn } from '@/lib/utils';

const PATH = '/resources/zerodha-tradebook-analyzer';
const NAME = 'Zerodha tradebook analyzer';
const TITLE = 'Zerodha Tradebook Analyzer: Free P&L and Win Rate | TradeQut';
const DESCRIPTION =
  'Drop your Zerodha Console tradebook CSV to see realised P&L per trade, win rate, profit factor and drawdown. It runs in your browser; the file is not uploaded.';

/** The day Zerodha's pages below were read. */
const ZERODHA_CHECKED = '2026-12-05';
const ZERODHA_CHARGES_URL = 'https://zerodha.com/charges';
const TRADEBOOK_HELP_URL = 'https://support.zerodha.com/category/console/reports/articles/where-can-i-see-all-the-trades-i-ve-taken-for-a-particular-period';
const FO_AVERAGE_URL = 'https://support.zerodha.com/category/trading-and-markets/trading-faqs/f-otrading/articles/buy-average-f-o';
const HOLDINGS_AVERAGE_URL = 'https://support.zerodha.com/category/console/portfolio/console-holdings/articles/how-is-the-buy-average-calculated-in-q';
const VERIFIED_PNL_URL = 'https://support.zerodha.com/category/console/reports/other-queries/articles/verified-p-l';
const PNL_REPORT_URL = 'https://support.zerodha.com/category/console/reports/profit-and-loss-report/articles/where-can-i-get-my-profit-and-loss-reports-from';

/** Round trips and symbols listed before "Show all", and the most "Show all" lists. */
const ROWS_SHOWN = 25;
const ROWS_MAX = 500;

const rupees = (n: number): string => formatMoney(n, 'INR', { decimals: 2 });
const signedRupees = (n: number): string => formatMoney(n, 'INR', { decimals: 2, sign: true });
const plural = (n: number, one: string, many: string): string => `${formatCount(n)} ${n === 1 ? one : many}`;

const PART_LABELS: Record<ChargePart, string> = {
  brokerage: 'Brokerage',
  stt: 'STT',
  exchange: 'NSE transaction charge',
  ipft: 'NSE IPFT contribution',
  sebi: 'SEBI turnover fee',
  stamp: 'Stamp duty',
  gst: 'GST',
};
const PART_ORDER: ChargePart[] = ['brokerage', 'stt', 'exchange', 'ipft', 'sebi', 'stamp', 'gst'];

const FAQ: FaqItem[] = [
  {
    question: 'Is my tradebook uploaded anywhere?',
    answer:
      'No. The file is read by JavaScript in this browser tab and every figure is worked out there. It is not sent to TradeQut or to anyone else, and nothing is saved: reloading or closing the tab discards it. The page works the same with the network switched off once it has loaded.',
  },
  {
    question: 'Where do I download the Zerodha tradebook?',
    answer:
      'Sign in to Console at console.zerodha.com, open Reports, then Tradebook, choose the segment and a date range and click the arrow button. The control beside the Download button offers XLSX or CSV: this page reads the CSV. Zerodha allows at most 365 days per download and gives one file per segment.',
  },
  {
    question: 'Why is the P&L here different from the P&L report on Console?',
    answer:
      "Usually for one of four reasons. This page's main figure is before charges, while Zerodha describes its net realised P&L as after brokerage, stamp duty, STT, exchange transaction charges, SEBI charges and GST. A position that was opened before the first date in the file, or is still open at its end, is left out here. Zerodha keeps same-day trades in a share apart from your holdings, and this page pairs every sell with the oldest buy in the file. And an option that expired or was exercised has no row in the tradebook.",
  },
  {
    question: 'Does the Zerodha tradebook include brokerage and STT?',
    answer:
      'No. Each row is one execution: symbol, date, exchange, segment, buy or sell, quantity, price, and the trade and order IDs. Charges are on your contract notes. For futures and options traded on NSE this page estimates them from published rates; for equity it shows P&L before charges only.',
  },
  {
    question: 'How is the win rate worked out?',
    answer:
      'It is the number of closed round trips with a profit before charges, divided by all closed round trips. A round trip runs from the first execution that opens a position in one instrument to the execution that brings it back to zero, so a position you built in three buys and sold in two parts counts once. Round trips that closed at exactly zero count in the total but not as wins.',
  },
  {
    question: 'Can I use these figures for my income-tax return?',
    answer:
      'This page is not made for that and is not tax advice. It applies no tax rule, leaves out positions it cannot see whole and estimates charges instead of reading them. Your contract notes and the tax P&L report on Console are the records; take those to a chartered accountant.',
  },
];

type Source = { kind: 'sample' } | { kind: 'file'; name: string; size: number };

function Money({ value }: { value: number }) {
  const sign = signOf(value);
  return <span className={cn('num whitespace-nowrap', sign === 'positive' && 'text-profit', sign === 'negative' && 'text-loss')}>{signedRupees(value)}</span>;
}

const Num = ({ children }: { children: ReactNode }) => <span className="num">{children}</span>;

function Stat({ label, children, note }: { label: string; children: ReactNode; note?: string }) {
  return (
    <div className="rounded-md border border-border/60 p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-base font-semibold text-foreground">{children}</dd>
      {note && <dd className="mt-0.5 text-xs text-muted-foreground">{note}</dd>}
    </div>
  );
}

const winRateText = (pct: number | null): string => (pct === null ? '—' : formatPercent(pct, 1));

const groupCells = (r: GroupRow): ReactNode[] => [r.label, <Num key="n">{formatCount(r.trades)}</Num>, <Num key="w">{winRateText(r.winRatePct)}</Num>, <Money key="g" value={r.grossPnl} />];

function chargesCell(r: GroupRow): ReactNode {
  if (r.chargedTrades === 0) return 'not estimated';
  return (
    <>
      <Num>{rupees(r.charges)}</Num>
      {r.chargedTrades < r.trades ? ` (${formatCount(r.chargedTrades)} of ${formatCount(r.trades)})` : ''}
    </>
  );
}

const showAllClass = 'mb-6 inline-flex h-10 max-md:h-11 items-center rounded-md border border-input px-4 text-sm font-medium text-foreground hover:bg-secondary';

function Results({ book, report, source }: { book: Tradebook; report: Report; source: Source }) {
  const [allTrips, setAllTrips] = useState(false);
  const [allSymbols, setAllSymbols] = useState(false);
  const { stats, charges } = report;
  const afterCheck = book.lastDate > RATES_CHECKED_ON;
  const fitsImport = source.kind === 'file' && source.size <= IMPORT_MAX_BYTES && book.trips.length <= IMPORT_MAX_TRADES;

  // Newest close first; each row keeps its place in book.trips so it finds its charges.
  const tripRows = book.trips.map((t, i) => ({ t, charge: report.tripCharges[i] })).reverse();
  const shownTrips = tripRows.slice(0, allTrips ? ROWS_MAX : ROWS_SHOWN);
  const shownSymbols = report.byUnderlying.slice(0, allSymbols ? ROWS_MAX : ROWS_SHOWN);

  const left: string[] = [];
  if (book.openPositions) left.push(`${plural(book.openPositions, 'position is', 'positions are')} still open at the end of the file and not in the figures.`);
  if (book.unmatchedFills) {
    left.push(
      `${plural(book.unmatchedFills, 'sale of shares has', 'sales of shares have')} no buy in the file, so the shares were bought before its first date: left out. Download an earlier date range to pair them.`,
    );
  }
  if (book.expiredClosed) {
    left.push(
      `${plural(book.expiredClosed, 'bought option has', 'bought options have')} no closing trade and the file runs past the expiry: counted as closed at ₹0 on the expiry date. If it expired in the money, the settlement is not in the tradebook and the loss shown is too large.`,
    );
  }
  if (book.otherSegmentFills) left.push(`${plural(book.otherSegmentFills, 'currency or commodity execution was', 'currency or commodity executions were')} left out: this page does not cover those segments.`);
  if (book.skippedRows) left.push(`${plural(book.skippedRows, 'row was', 'rows were')} skipped: no side, quantity, price or date, or a trade ID already read.`);

  return (
    <div className="mt-6">
      <h2 className="mb-1 text-base font-semibold text-foreground">Results</h2>
      {source.kind === 'sample' ? (
        <p className="mb-4 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm text-foreground">
          Sample data: made-up trades and prices, not a real account. Equity and F&amp;O rows share one file here so that every table has something to show.
        </p>
      ) : (
        <p className="mb-4 break-all text-sm text-foreground-soft">{source.name}</p>
      )}
      <p className="mb-4 text-sm text-foreground-soft">
        {plural(book.fills, 'execution', 'executions')} read, dated {formatDayText(book.firstDate, true)} to {formatDayText(book.lastDate, true)} (IST). Nothing was
        uploaded.
      </p>

      {stats.trades === 0 ? (
        <p className="mb-4 text-sm text-foreground">No closed round trip was found: nothing in this file was both opened and closed.</p>
      ) : (
        <>
          <dl className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Round trips closed">
              <Num>{formatCount(stats.trades)}</Num>
            </Stat>
            <Stat label="Gross realised P&L" note="before charges">
              <Money value={stats.grossPnl} />
            </Stat>
            <Stat
              label="Estimated charges"
              note={charges ? `${charges.partial ? 'partial; ' : ''}${formatCount(charges.trades)} of ${formatCount(stats.trades)} round trips` : 'equity and BSE: not estimated here'}
            >
              {charges ? <Num>{rupees(charges.total)}</Num> : 'Not estimated'}
            </Stat>
            <Stat label="Net P&L after estimated charges" note={charges && charges.trades < stats.trades ? 'gross less the charges estimated' : undefined}>
              {charges ? <Money value={charges.net} /> : 'Not estimated'}
            </Stat>
            <Stat label="Win rate" note={`${formatCount(stats.wins)} of ${formatCount(stats.trades)}`}>
              <Num>{winRateText(stats.winRatePct)}</Num>
            </Stat>
            <Stat label="Profit factor" note={stats.profitFactor === null && stats.wins > 0 ? 'no losing round trip' : undefined}>
              <Num>{formatProfitFactor(stats.profitFactor, stats.wins, stats.trades)}</Num>
            </Stat>
            <Stat label="Average win">{stats.avgWin === null ? '—' : <Money value={stats.avgWin} />}</Stat>
            <Stat label="Average loss">{stats.avgLoss === null ? '—' : <Money value={-stats.avgLoss} />}</Stat>
            <Stat label="Largest win">{stats.largestWin === null ? '—' : <Money value={stats.largestWin} />}</Stat>
            <Stat label="Largest loss">{stats.largestLoss === null ? '—' : <Money value={stats.largestLoss} />}</Stat>
            <Stat label="Max drawdown" note="on the closed-trade curve">
              <Num>{rupees(stats.maxDrawdown)}</Num>
            </Stat>
          </dl>
          <p className="mb-4 text-xs text-muted-foreground">
            Win rate, profit factor, averages and drawdown are on P&amp;L before charges. Estimates only: your contract notes carry the charged amounts.
          </p>
        </>
      )}

      {left.length > 0 && (
        <div className="mb-6 rounded-md border border-border/60 p-3">
          <h3 className="mb-2 text-sm font-semibold text-foreground">Left out or assumed</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground-soft">
            {left.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}

      {stats.trades > 0 && (
        <>
          <Table
            caption="By segment"
            head={['Segment', 'Round trips', 'Win rate', 'Gross P&L', 'Estimated charges', 'Net of them']}
            rows={report.bySegment.map((r) => [...groupCells(r), chargesCell(r), r.chargedTrades === 0 ? '—' : <Money key="net" value={r.grossPnl - r.charges} />])}
          />

          {charges ? (
            <>
              <Table
                caption={`Estimated charges on ${plural(charges.trades, 'NSE futures or options round trip', 'NSE futures and options round trips')}`}
                head={['Charge', 'Amount']}
                rows={[...PART_ORDER.map((key) => [PART_LABELS[key], <Num key={key}>{rupees(charges.parts[key])}</Num>]), ['Total', <Num key="total">{rupees(charges.total)}</Num>]]}
              />
              <ul className="mb-6 list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                {charges.trades < stats.trades && (
                  <li>
                    {formatCount(stats.trades - charges.trades)} of {formatCount(stats.trades)} round trips have no estimate: the rate table on this site covers
                    futures and options on NSE, not equity or BSE contracts. When you import the tradebook into TradeQut, charges are estimated for equity
                    trades too.
                  </li>
                )}
                {charges.partial && (
                  <li>Partial: for trades before 1 Oct 2024 the NSE transaction charge and GST are left out, because NSE then charged by each broker&apos;s monthly volume.</li>
                )}
                {afterCheck && <li>Some trades are dated after {formatDayText(RATES_CHECKED_ON, true)}, when the rates were last checked: a later circular may have changed one.</li>}
                <li>STT on an option exercised at expiry is not included.</li>
              </ul>
            </>
          ) : (
            <p className="mb-6 text-sm text-foreground-soft">
              Charges are not estimated for this file: the rate table on this site covers futures and options on NSE, not equity or BSE contracts. When you
              import the tradebook into TradeQut, charges are estimated for equity trades too and P&amp;L is shown net of them.
            </p>
          )}

          <Table caption="By weekday of the close (IST)" head={['Weekday', 'Round trips', 'Win rate', 'Gross P&L']} rows={report.byWeekday.map(groupCells)} />

          <Table
            caption={`By underlying or symbol, largest result first${report.byUnderlying.length > shownSymbols.length ? ` (${formatCount(shownSymbols.length)} of ${formatCount(report.byUnderlying.length)})` : ''}`}
            head={['Underlying or symbol', 'Round trips', 'Win rate', 'Gross P&L']}
            rows={shownSymbols.map(groupCells)}
          />
          {!allSymbols && report.byUnderlying.length > ROWS_SHOWN && (
            <button type="button" onClick={() => setAllSymbols(true)} className={showAllClass}>
              Show all symbols
            </button>
          )}

          <Table
            caption={`Round trips, newest first${tripRows.length > shownTrips.length ? ` (${formatCount(shownTrips.length)} of ${formatCount(tripRows.length)})` : ''}`}
            head={['Closed', 'Symbol', 'Segment', 'Side', 'Quantity', 'Entry', 'Exit', 'Gross P&L', 'Est. charges']}
            rows={shownTrips.map(({ t, charge }) => [
              <span key="d" className="whitespace-nowrap">
                {formatDateShort(t.closeDate, true)}
              </span>,
              t.expired ? `${t.symbol} (expired, closed at ₹0)` : t.symbol,
              SEGMENT_LABELS[t.segment],
              t.side === 'long' ? 'Long' : 'Short',
              <Num key="q">{formatQuantity(t.quantity)}</Num>,
              <Num key="e">{formatPrice(t.entryPrice, 2)}</Num>,
              <Num key="x">{formatPrice(t.exitPrice, 2)}</Num>,
              <Money key="g" value={t.grossPnl} />,
              charge ? <Num key="c">{rupees(charge.total)}</Num> : '—',
            ])}
          />
          {!allTrips && tripRows.length > ROWS_SHOWN && (
            <button type="button" onClick={() => setAllTrips(true)} className={showAllClass}>
              {tripRows.length > ROWS_MAX ? `Show the newest ${formatCount(ROWS_MAX)} round trips` : 'Show all round trips'}
            </button>
          )}
        </>
      )}

      <div className="signed-out-only rounded-lg border border-primary/30 bg-primary/5 p-5">
        <h3 className="text-base font-semibold text-foreground">{source.kind === 'sample' ? 'Keep your own trades as a journal' : 'Keep these trades as a journal'}</h3>
        <p className="mt-1 text-sm text-foreground-soft">
          {source.kind === 'sample'
            ? 'Your own tradebook gets the same breakdown here, and the same file imports into TradeQut. After you sign up, drop it on the Import page, even before you set up a trading account:'
            : fitsImport
              ? 'The same tradebook file imports into TradeQut. After you sign up, drop it on the Import page, even before you set up a trading account:'
              : `TradeQut imports tradebook files of up to ${IMPORT_MAX_BYTES / (1024 * 1024)} MB and ${formatCount(IMPORT_MAX_TRADES)} trades each, so download this history from Console in shorter date ranges and import them one after another:`}{' '}
          each round trip becomes a trade you can tag, mark with the mistake made and the rule it broke, and the India charges and tax P&amp;L report adds the
          year up. {TRIAL_DAYS}-day free trial with every Pro feature, no card.
        </p>
        <Link
          to="/signup?ref=zerodha-analyzer"
          className="mt-3 inline-flex h-10 max-md:h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {fitsImport ? 'Import this file into TradeQut' : 'Import your tradebook into TradeQut'}
        </Link>
      </div>
    </div>
  );
}

export function ZerodhaTradebookAnalyzerPage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [book, setBook] = useState<Tradebook | null>(null);
  const [source, setSource] = useState<Source | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [over, setOver] = useState(false);
  const [brokerageText, setBrokerageText] = useState(String(DEFAULT_BROKERAGE_PER_ORDER));
  // Counts the files shown, so each one starts with its long tables collapsed.
  const [shown, setShown] = useState(0);

  const brokerage = parseDecimal(brokerageText);
  const report = useMemo(() => (book ? summarize(book, brokerage) : null), [book, brokerage]);

  const show = (bytes: Uint8Array, from: Source) => {
    const out = readTradebook(bytes);
    setSource(from);
    setShown((n) => n + 1);
    setBook(out.status === 'ok' ? out.book : null);
    setError(out.status === 'ok' ? null : out.message);
  };

  const readFile = async (file: File) => {
    if (file.size > TRADEBOOK_MAX_BYTES) {
      setBook(null);
      setError(FILE_TOO_LARGE);
      return;
    }
    setReading(true);
    try {
      show(new Uint8Array(await file.arrayBuffer()), { kind: 'file', name: file.name, size: file.size });
    } catch {
      setBook(null);
      setError('The file could not be read. Download the tradebook again and retry.');
    } finally {
      setReading(false);
    }
  };

  const summary = error
    ? error
    : book && report
      ? `Analysis ready: ${plural(report.stats.trades, 'round trip', 'round trips')}, gross P&L ${signedRupees(report.stats.grossPnl)}, win rate ${winRateText(report.stats.winRatePct)}.`
      : '';

  return (
    <ContentPageShell title={TITLE} description={DESCRIPTION} path={PATH} jsonLd={calculatorSchema(NAME, DESCRIPTION, PATH, FAQ)} maxWidth="max-w-5xl">
      <Crumbs parent={{ path: '/resources', label: 'Resources' }} current={NAME} />

      <h1 className="mb-2 text-[32px] font-semibold leading-tight text-foreground sm:text-[40px]">Zerodha tradebook analyzer</h1>
      <p className="mb-6 text-base text-foreground-soft">
        Realised P&amp;L per trade, win rate, profit factor and drawdown from the tradebook CSV you download from Console. Free, no sign-up.
      </p>

      <div className="max-w-[72ch]">
        <ShortAnswer>
          Drop the tradebook CSV from Zerodha Console (Reports, then Tradebook) on this page. It pairs buys with sells, first in, first out, into closed
          round trips and shows the realised P&amp;L of each one, win rate, profit factor, average win and loss and maximum drawdown, with estimated charges
          and net P&amp;L for futures and options on NSE. The file is read in your browser and never uploaded.
        </ShortAnswer>
      </div>

      <section aria-labelledby="analyzer" className="panel mb-12 p-5">
        <h2 id="analyzer" className="mb-4 text-base font-semibold text-foreground">
          Analyze a tradebook
        </h2>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const file = e.dataTransfer.files[0];
            if (file) void readFile(file);
          }}
          className={cn('rounded-lg border border-dashed p-5', over ? 'border-primary bg-muted' : 'border-border-strong/50')}
        >
          <label htmlFor="tradebook-file" className={calcLabelClass}>
            Zerodha tradebook CSV
          </label>
          <p className="text-sm text-foreground-soft">Drop the file here or choose it. It is read in this browser tab and is not uploaded.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="inline-flex h-10 max-md:h-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Choose CSV file
            </button>
            <button
              type="button"
              onClick={() => show(new TextEncoder().encode(SAMPLE_TRADEBOOK_CSV), { kind: 'sample' })}
              className="inline-flex h-10 max-md:h-11 items-center rounded-md border border-input px-4 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Try with sample data
            </button>
          </div>
          <input
            ref={fileInput}
            id="tradebook-file"
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void readFile(file);
            }}
          />
          <p className="mt-3 text-xs text-muted-foreground">One CSV at a time, up to 10 MB. Equity and F&amp;O tradebooks.</p>
        </div>

        <div className="mt-5 max-w-sm">
          <label htmlFor="brokerage" className={calcLabelClass}>
            Brokerage per executed order (₹)
          </label>
          <DecimalInput id="brokerage" value={brokerageText} onChange={setBrokerageText} error={brokerage < 0 ? 'Type 0 or a positive amount.' : null} />
          <p className="mt-1 text-xs text-muted-foreground">
            For the charges estimate on NSE futures and options. ₹{DEFAULT_BROKERAGE_PER_ORDER} is Zerodha&apos;s published rate: flat per executed order for
            options, and {FUTURES_BROKERAGE_PCT}% of the order or ₹{DEFAULT_BROKERAGE_PER_ORDER}, whichever is lower, for futures (
            <A to={ZERODHA_CHARGES_URL}>zerodha.com/charges</A>, checked {formatDayText(ZERODHA_CHECKED, true)}).
          </p>
        </div>

        {reading && <p className="mt-5 text-sm text-foreground-soft">Reading the file…</p>}
        {error && (
          <p role="alert" className="mt-5 text-sm text-loss">
            {error}
          </p>
        )}
        {book && report && source && <Results key={shown} book={book} report={report} source={source} />}
        <LiveResult text={summary} />
      </section>

      <div className="max-w-[72ch]">
        <Callout title="A reading aid, not a statement">
          The figures are worked out from the executions in one file and the charges are estimates. Your contract notes and the reports on Console are the
          record. Nothing here is tax advice.
        </Callout>

        <H2 id="download">How to download the tradebook from Console</H2>
        <OL>
          <li>Sign in to Console at console.zerodha.com.</li>
          <li>
            Open <em>Reports</em>, then <em>Tradebook</em>.
          </li>
          <li>Pick the segment, for example Equity or F&amp;O, set the date range and click the arrow button.</li>
          <li>Use the control beside the Download button and choose CSV.</li>
        </OL>
        <P>
          Zerodha says the tradebook can be downloaded for at most 365 days at a time, and each segment is its own file, so analyze the equity and the F&amp;O
          tradebook separately. The longer walk-through, with what each column holds, is in{' '}
          <A to="/blog/zerodha-tradebook-pnl">how to read the Zerodha tradebook P&amp;L</A>.
        </P>

        <H2 id="numbers">What the numbers mean</H2>
        <UL>
          <li>
            <strong>Round trip</strong>: one position in one instrument, from the execution that opens it to the one that brings it back to zero. Adding to a
            position or selling it in parts stays inside the same round trip; a sell larger than the position closes it and opens a short with the rest.
          </li>
          <li>
            <strong>Gross realised P&amp;L</strong>: sell value minus buy value of the closed round trips, before any charge.
          </li>
          <li>
            <strong>Win rate</strong>: round trips with a profit, divided by all round trips. On its own it says little; read it with the average win and loss.
            See <A to="/glossary/win-rate">win rate</A>.
          </li>
          <li>
            <strong>Profit factor</strong>: the sum of the winning round trips divided by the sum of the losing ones. Above 1 the wins outweigh the losses.
            See <A to="/glossary/profit-factor">profit factor</A>.
          </li>
          <li>
            <strong>Maximum drawdown</strong>: the round trips are put in the order they closed and their P&amp;L is added up; the drawdown is the largest fall
            of that running total below its highest point so far, in rupees. See <A to="/glossary/maximum-drawdown">maximum drawdown</A>.
          </li>
          <li>
            <strong>Estimated charges</strong>: brokerage as you typed it, plus STT, the NSE transaction charge and IPFT contribution, SEBI fee, stamp duty and
            GST at the rates in force on each trade date. The rates and the circular behind each one are on{' '}
            <A to="/resources/fo-charges-rates">STT rates and F&amp;O charges by date</A>, last checked {formatDayText(RATES_CHECKED_ON, true)}.
          </li>
          <li>
            <strong>Segments</strong>: an equity round trip opened and closed on the same day (IST) is intraday, otherwise delivery; futures and options are
            told apart by the contract symbol.
          </li>
        </UL>

        <H2 id="console-difference">Why this can differ from Console&apos;s P&amp;L statement</H2>
        <P>The tradebook is a list of executions, and a P&amp;L built from it has to make choices that a broker&apos;s own report makes differently.</P>
        <UL>
          <li>
            <strong>Charges.</strong> The tradebook has none, so the main figure here is before charges. Zerodha describes its net realised P&amp;L as
            calculated after deducting brokerage, stamp duty, STT, exchange transaction charges, SEBI charges and GST. Compare gross with gross.
          </li>
          <li>
            <strong>Matching.</strong> Zerodha says Kite and Console use first in, first out, and that the buy average of your holdings does not include
            intraday trades: a share bought and sold on the same day is treated as an intraday profit or loss. This page pairs every sell with the oldest
            open buy in the file, same day or not. If you hold a share and also trade it intraday, the total can be split between trades differently.
          </li>
          <li>
            <strong>Positions the file shows only in part.</strong> A position still open at the end of the file is left out. A sale of shares with no buy
            in the file is left out and counted. In F&amp;O, a trade that closes a position opened before the first date looks like a new position, so start
            the date range on a day you held no open contracts.
          </li>
          <li>
            <strong>Expiry.</strong> An option left to expire has no closing row. A bought option is counted as closed at ₹0 once the file runs past its
            expiry, which is wrong if it expired in the money; a sold option left to expire stays counted as open.
          </li>
          <li>
            <strong>Corporate actions and transfers.</strong> Zerodha lists the results of corporate actions, IPO allotments and shares moved from another
            broker in separate external tradebooks. They are not in this file, and after a split or bonus the quantities bought and sold no longer pair.
          </li>
        </UL>
        <P>
          Zerodha itself advises cross-checking its P&amp;L report against the tradebook, contract notes and funds statement. For futures held overnight, the
          daily mark-to-market entries on the ledger are a third set of figures: see{' '}
          <A to="/blog/mtm-vs-realised-pnl-futures-options">MTM vs realised P&amp;L in futures and options</A>.
        </P>

        <H2 id="privacy">Privacy: the file stays in your browser</H2>
        <P>
          Choosing or dropping a file hands it to the script on this page, which reads it in memory and builds the tables. The page sends no request that
          carries the file or anything read from it, writes nothing to browser storage, and discards the file when you reload the tab. You can check this
          yourself: load the page, switch the network off and analyze the file, and the results come out the same.
        </P>

        <H2 id="limits">Limits</H2>
        <UL>
          <li>CSV only, one file at a time, up to 10 MB.</li>
          <li>Equity and F&amp;O tradebooks. Currency and commodity rows are left out and counted.</li>
          <li>
            Charges are estimated only for futures and options on NSE. Equity trades and contracts on BSE show P&amp;L before charges; brokerage is the one
            amount you type, not your actual plan.
          </li>
          <li>Times are read as Indian Standard Time, and a round trip belongs to the day it closed.</li>
          <li>The page keeps no history, tags or notes: close the tab and the results are gone. A journal keeps them.</li>
        </UL>
        <P>
          TradeQut reads the same file, CSV or XLSX, estimates charges on equity trades as well and keeps the result: see the{' '}
          <A to="/zerodha-trading-journal">Zerodha trading journal</A>, the <A to="/fo-trading-journal">F&amp;O trading journal</A> and the{' '}
          <A to="/trading-journal-india">journal for Indian traders</A>. It is a journal for forex, stocks, futures, options and crypto, not only for Indian
          markets. Charges are not part of turnover for tax audit; that sum is on the{' '}
          <A to="/resources/fo-turnover-calculator">F&amp;O turnover calculator</A>.
        </P>

        <Faq items={FAQ} />
        <Sources
          items={[
            { label: 'Zerodha Support: where to see the trades taken for a period (Tradebook on Console, 365-day limit, XLSX or CSV)', url: TRADEBOOK_HELP_URL, checked: ZERODHA_CHECKED },
            { label: 'Zerodha: brokerage and charges', url: ZERODHA_CHARGES_URL, checked: ZERODHA_CHECKED },
            { label: 'Zerodha Support: how is buy average calculated for F&O trades (first in, first out on Kite and Console)', url: FO_AVERAGE_URL, checked: ZERODHA_CHECKED },
            { label: 'Zerodha Support: how is the buy average calculated in Console (intraday trades are not in the holdings average)', url: HOLDINGS_AVERAGE_URL, checked: ZERODHA_CHECKED },
            { label: 'Zerodha Support: what is Verified P&L (net realised P&L is after charges)', url: VERIFIED_PNL_URL, checked: ZERODHA_CHECKED },
            { label: 'Zerodha Support: how to view or download the profit and loss report (cross-check with the tradebook and contract notes)', url: PNL_REPORT_URL, checked: ZERODHA_CHECKED },
          ]}
        />
        <Disclaimer>
          Estimates for information only, not tax or investment advice. TradeQut is not affiliated with Zerodha; menu names and reports change, and
          Zerodha&apos;s own help pages are the reference. TradeQut is a journaling and analytics tool, not a SEBI-registered investment adviser or research
          analyst, and nothing here is a recommendation to buy or sell any security. Your contract notes are the record of what you were charged.
        </Disclaimer>
        <SignupCta />
      </div>
    </ContentPageShell>
  );
}
