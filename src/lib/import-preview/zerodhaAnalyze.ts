/**
 * Zerodha Console tradebook → closed round trips and their statistics, for the public analyzer
 * (/resources/zerodha-tradebook-analyzer). Runs in the caller's tab: nothing here touches the network or storage.
 * Every date is an IST calendar day. P&L is before charges, in rupees, as price × quantity printed in the file.
 */
import { calculateCharges, type PartKey } from '@/lib/charges/foRateHistory';
import { profitFactor, winRate } from '@/lib/glossaryCalc';
import { round2 } from '@/lib/pnl';
import { decodeCsv } from './zerodhaDecode';
import { zerodha } from './parsers/zerodha';
import { buildEpisodes, type Episode, type Leg } from './roundtrip';
import { istDate } from './table';
import type { Fill } from './types';
import { FileFormatError } from './xlsx';

export type SegmentId = 'equity-intraday' | 'equity-delivery' | 'futures' | 'options' | 'fo-other';

export const SEGMENT_LABELS: Record<SegmentId, string> = {
  'equity-intraday': 'Equity intraday',
  'equity-delivery': 'Equity delivery',
  futures: 'F&O futures',
  options: 'F&O options',
  'fo-other': 'F&O, contract not recognised',
};

export interface RoundTrip {
  symbol: string;
  /** Underlying of a contract; the symbol itself for a share. */
  underlying: string;
  segment: SegmentId;
  side: 'long' | 'short';
  quantity: number;
  entryPrice: number;
  exitPrice: number;
  /** IST calendar days, YYYY-MM-DD. */
  openDate: string;
  closeDate: string;
  /** Before charges, rounded to the paisa. */
  grossPnl: number;
  /** A bought option with no closing row, closed at 0 on its expiry because the file runs past that date. */
  expired: boolean;
  /** The matched legs; charges are estimated on these. */
  episode: Episode;
}

export interface Tradebook {
  /** Closed round trips, oldest close first. */
  trips: RoundTrip[];
  /** Executions read, other segments left out. */
  fills: number;
  /** IST calendar days of the first and last execution read. */
  firstDate: string;
  lastDate: string;
  /** Rows that are not executions, are incomplete or repeat a trade id. */
  skippedRows: number;
  /** Currency and commodity executions, which this page does not cover. */
  otherSegmentFills: number;
  /** Positions still open at the end of the file. */
  openPositions: number;
  /** Closing executions whose opening is not in the file. */
  unmatchedFills: number;
  /** Round trips in `trips` that are bought options closed at 0 on expiry. */
  expiredClosed: number;
}

export type ReadOutcome = { status: 'ok'; book: Tradebook } | { status: 'error'; message: string };

const NOT_A_TRADEBOOK =
  'This does not look like a Zerodha Console tradebook. The file needs a header row with the columns symbol, trade_type, quantity, price, trade_id and order_id. Download it from Console: Reports, then Tradebook.';
const NO_TRADES = 'The header row is a Zerodha tradebook, but no executions could be read under it.';
const ONLY_OTHER_SEGMENTS = 'This tradebook holds only currency or commodity trades, which this page does not cover. Use the equity or F&O tradebook.';

/** Same tests as the importer: an MCX row is a commodity contract and CDS or BCD a currency one. */
const isOtherSegment = (f: Fill): boolean => f.assetClass === 'commodity' || /MCX|CDS|BCD/.test((f.exchange ?? '').toUpperCase());

function segmentOf(e: Episode): SegmentId {
  const { assetClass, expiry } = e.instrument;
  if (assetClass === 'stock') return istDate(e.openTime) === istDate(e.closeTime) ? 'equity-intraday' : 'equity-delivery';
  if (assetClass === 'options') return 'options';
  // An F&O row whose symbol could not be read is filed as futures by the symbol reader, with no expiry.
  return assetClass === 'futures' && expiry ? 'futures' : 'fo-other';
}

const toTrip = (e: Episode): RoundTrip => ({
  symbol: e.instrument.symbol,
  underlying: e.instrument.underlying ?? e.instrument.symbol,
  segment: segmentOf(e),
  side: e.side === 'BUY' ? 'long' : 'short',
  quantity: e.quantity,
  entryPrice: e.entryPrice,
  exitPrice: e.exitPrice,
  openDate: istDate(e.openTime),
  closeDate: istDate(e.closeTime),
  grossPnl: round2(e.grossPoints),
  expired: e.expiredWorthless === true,
  episode: e,
});

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Reads the bytes of a tradebook CSV. An unreadable or unsupported file comes back as a message, never as a throw. */
export function readTradebook(bytes: Uint8Array): ReadOutcome {
  let rows;
  try {
    rows = decodeCsv(bytes);
  } catch (e) {
    if (e instanceof FileFormatError) return { status: 'error', message: e.message };
    throw e;
  }
  const table = { kind: 'csv' as const, fileName: '', sheets: [{ name: 'csv', rows }] };
  if (zerodha.detect(table) === 0) return { status: 'error', message: NOT_A_TRADEBOOK };

  const parsed = zerodha.parse(table, { utcOffsetMinutes: zerodha.defaultUtcOffsetMinutes, warnings: [] });
  if (parsed.kind !== 'fills') return { status: 'error', message: NOT_A_TRADEBOOK };
  const fills = parsed.fills.filter((f) => !isOtherSegment(f));
  const otherSegmentFills = parsed.fills.length - fills.length;
  if (!fills.length) return { status: 'error', message: otherSegmentFills ? ONLY_OTHER_SEGMENTS : NO_TRADES };

  const matched = buildEpisodes(fills);
  const trips = matched.episodes.map(toTrip).sort((a, b) => byText(a.episode.closeTime, b.episode.closeTime) || byText(a.episode.openTime, b.episode.openTime));
  const days = fills.map((f) => istDate(f.time));
  return {
    status: 'ok',
    book: {
      trips,
      fills: fills.length,
      firstDate: days.reduce((a, b) => (a < b ? a : b)),
      lastDate: days.reduce((a, b) => (a > b ? a : b)),
      skippedRows: parsed.skipped,
      otherSegmentFills,
      openPositions: matched.openPositions,
      unmatchedFills: matched.unmatchedFills,
      expiredClosed: matched.expiredClosed,
    },
  };
}

export const DEFAULT_BROKERAGE_PER_ORDER = 20;
/** Zerodha's futures brokerage: this percent of the order's value or the per-order amount, whichever is lower. Options pay the per-order amount. */
export const FUTURES_BROKERAGE_PCT = 0.03;

export type ChargePart = 'brokerage' | PartKey;
export const CHARGE_PARTS: ChargePart[] = ['brokerage', 'stt', 'exchange', 'ipft', 'sebi', 'stamp', 'gst'];

export interface TripCharges {
  total: number;
  /** False: a leg is dated before NSE had one rate per trade, so its exchange charge and the GST on it are not in `total`. */
  complete: boolean;
  parts: Record<ChargePart, number>;
}

/** The rate table covers NSE futures and options only, and needs to know which of the two a contract is. */
const canEstimate = (t: RoundTrip): boolean => (t.segment === 'futures' || t.segment === 'options') && /^(NSE|NFO)$/i.test(t.episode.instrument.exchange ?? '');

const emptyParts = (): Record<ChargePart, number> => ({ brokerage: 0, stt: 0, exchange: 0, ipft: 0, sebi: 0, stamp: 0, gst: 0 });

/**
 * Estimated charges of each round trip, in the order given; null where no rate table applies (equity, BSE). Brokerage is
 * per executed order: an order's amount is worked out on everything it filled, then shared between its legs by value.
 * Statutory charges use the rates in force on each leg's own date. STT on an exercised option is not included.
 */
export function estimateCharges(trips: RoundTrip[], brokeragePerOrder: number): (TripCharges | null)[] {
  const perOrder = Number.isFinite(brokeragePerOrder) && brokeragePerOrder > 0 ? brokeragePerOrder : 0;
  const orderKey = (t: RoundTrip, l: Leg) => `${t.symbol}|${l.orderId}|${istDate(l.time)}|${l.side}`;
  const orderValue = new Map<string, number>();
  for (const t of trips) {
    if (!canEstimate(t)) continue;
    for (const l of t.episode.legs) orderValue.set(orderKey(t, l), (orderValue.get(orderKey(t, l)) ?? 0) + l.quantity * l.price);
  }

  return trips.map((t) => {
    if (!canEstimate(t)) return null;
    const kind = t.segment === 'futures' ? 'futures' : 'options';
    const parts = emptyParts();
    let complete = true;
    for (const l of t.episode.legs) {
      const value = l.quantity * l.price;
      const whole = orderValue.get(orderKey(t, l)) ?? value;
      const order = kind === 'options' ? perOrder : Math.min((whole * FUTURES_BROKERAGE_PCT) / 100, perOrder);
      const c = calculateCharges({
        date: istDate(l.time),
        leg: `${kind}-${l.side === 'BUY' ? 'buy' : 'sell'}`,
        value,
        brokerage: whole > 0 ? (order * value) / whole : 0,
      });
      parts.brokerage += c.brokerage;
      for (const key of CHARGE_PARTS) if (key !== 'brokerage') parts[key] += c.parts[key].amount ?? 0;
      complete &&= c.complete;
    }
    for (const key of CHARGE_PARTS) parts[key] = round2(parts[key]);
    return { total: round2(CHARGE_PARTS.reduce((sum, key) => sum + parts[key], 0)), complete, parts };
  });
}

export interface Stats {
  trades: number;
  wins: number;
  losses: number;
  /** Round trips that closed at exactly zero. */
  zero: number;
  grossPnl: number;
  /** Wins ÷ all round trips, percent; null when there are none. */
  winRatePct: number | null;
  /** Null when nothing lost, so the ratio has no value. */
  profitFactor: number | null;
  avgWin: number | null;
  /** A positive amount. */
  avgLoss: number | null;
  largestWin: number | null;
  /** A negative amount. */
  largestLoss: number | null;
  /** Largest fall of the running total below its highest point so far, in rupees; the peak starts at 0 (as lib/dashboard.ts drawdownSeries). */
  maxDrawdown: number;
}

/** Statistics of a list of P&L amounts in the order the trades closed. */
export function statsOf(pnls: number[]): Stats {
  const won = pnls.filter((p) => p > 0);
  const lost = pnls.filter((p) => p < 0);
  const grossProfit = won.reduce((sum, p) => sum + p, 0);
  const grossLoss = -lost.reduce((sum, p) => sum + p, 0);
  const rate = winRate({ wins: won.length, losses: lost.length, zero: pnls.length - won.length - lost.length });
  const factor = profitFactor(grossProfit, grossLoss);
  let running = 0;
  let peak = 0;
  let maxDrawdown = 0;
  for (const p of pnls) {
    running += p;
    peak = Math.max(peak, running);
    maxDrawdown = Math.max(maxDrawdown, peak - running);
  }
  return {
    trades: pnls.length,
    wins: won.length,
    losses: lost.length,
    zero: pnls.length - won.length - lost.length,
    grossPnl: round2(grossProfit - grossLoss),
    winRatePct: rate.status === 'ok' ? rate.winRatePct : null,
    profitFactor: factor.status === 'ok' ? factor.profitFactor : null,
    avgWin: won.length ? round2(grossProfit / won.length) : null,
    avgLoss: lost.length ? round2(grossLoss / lost.length) : null,
    largestWin: won.length ? won.reduce((a, b) => Math.max(a, b)) : null,
    largestLoss: lost.length ? lost.reduce((a, b) => Math.min(a, b)) : null,
    maxDrawdown: round2(maxDrawdown),
  };
}

export interface GroupRow {
  label: string;
  trades: number;
  winRatePct: number | null;
  grossPnl: number;
  /** Sum of the estimates of the `chargedTrades` round trips that have one. */
  charges: number;
  chargedTrades: number;
}

export interface ChargesTotal {
  /** Round trips with an estimate. */
  trades: number;
  total: number;
  parts: Record<ChargePart, number>;
  /** Some estimated round trip is not `complete`. */
  partial: boolean;
  /** Gross P&L of every round trip less `total`. */
  net: number;
}

export interface Report {
  stats: Stats;
  /** Per round trip, in `book.trips` order. */
  tripCharges: (TripCharges | null)[];
  /** Null when no round trip could be estimated. */
  charges: ChargesTotal | null;
  bySegment: GroupRow[];
  byWeekday: GroupRow[];
  /** Largest absolute gross P&L first. */
  byUnderlying: GroupRow[];
}

const SEGMENT_ORDER: SegmentId[] = ['equity-intraday', 'equity-delivery', 'futures', 'options', 'fo-other'];
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Weekday name of a YYYY-MM-DD calendar day. */
const weekdayOf = (day: string): string => {
  const [y, m, d] = day.split('-').map(Number);
  return WEEKDAYS[(new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7];
};

function groupRows(trips: RoundTrip[], charges: (TripCharges | null)[], labelOf: (t: RoundTrip) => string): GroupRow[] {
  const groups = new Map<string, { pnls: number[]; charges: number; chargedTrades: number }>();
  trips.forEach((t, i) => {
    const label = labelOf(t);
    const g = groups.get(label) ?? { pnls: [], charges: 0, chargedTrades: 0 };
    g.pnls.push(t.grossPnl);
    const c = charges[i];
    if (c) {
      g.charges += c.total;
      g.chargedTrades++;
    }
    groups.set(label, g);
  });
  return [...groups].map(([label, g]) => {
    const s = statsOf(g.pnls);
    return { label, trades: s.trades, winRatePct: s.winRatePct, grossPnl: s.grossPnl, charges: round2(g.charges), chargedTrades: g.chargedTrades };
  });
}

const inOrder = (rows: GroupRow[], order: string[]): GroupRow[] => order.flatMap((label) => rows.filter((r) => r.label === label));

export function summarize(book: Tradebook, brokeragePerOrder: number): Report {
  const { trips } = book;
  const stats = statsOf(trips.map((t) => t.grossPnl));
  const tripCharges = estimateCharges(trips, brokeragePerOrder);
  const estimated = tripCharges.filter((c): c is TripCharges => c !== null);

  let charges: ChargesTotal | null = null;
  if (estimated.length) {
    const parts = emptyParts();
    for (const c of estimated) for (const key of CHARGE_PARTS) parts[key] += c.parts[key];
    for (const key of CHARGE_PARTS) parts[key] = round2(parts[key]);
    const total = round2(estimated.reduce((sum, c) => sum + c.total, 0));
    charges = { trades: estimated.length, total, parts, partial: estimated.some((c) => !c.complete), net: round2(stats.grossPnl - total) };
  }

  return {
    stats,
    tripCharges,
    charges,
    bySegment: inOrder(groupRows(trips, tripCharges, (t) => SEGMENT_LABELS[t.segment]), SEGMENT_ORDER.map((s) => SEGMENT_LABELS[s])),
    byWeekday: inOrder(groupRows(trips, tripCharges, (t) => weekdayOf(t.closeDate)), WEEKDAYS),
    byUnderlying: groupRows(trips, tripCharges, (t) => t.underlying).sort((a, b) => Math.abs(b.grossPnl) - Math.abs(a.grossPnl) || byText(a.label, b.label)),
  };
}
