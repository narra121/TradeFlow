/**
 * Statistics of the closed trades in a MetaTrader report, for the public analyzer (/resources/mt5-report-analyzer).
 * Definitions match the journal's Analytics (JournalAWSSetup src/shared/metrics/processors/core-stats.ts): a win is a
 * trade with net P&L above 0, a trade at exactly 0 is neither a win nor a loss, and every figure is on net P&L.
 */
import { WEEKDAY_NAMES } from '../format';
import { profitFactor, winRate } from '../glossaryCalc';
import { round2 } from '../pnl';
import type { ReportTrade } from './readReport';

export interface Tally {
  trades: number;
  wins: number;
  losses: number;
  net: number;
  /** Percent of all trades, those that closed at exactly 0 included. */
  winRatePct: number;
  /** null = no losing trade, so the ratio has no value. */
  profitFactor: number | null;
}

export interface Segment extends Tally {
  key: string;
}

export interface ReportStats extends Tally {
  /** Net P&L ÷ trades. */
  expectancy: number;
  /** null when no trade won. */
  avgWin: number | null;
  /** Size of the average loss, above 0; null when no trade lost. */
  avgLoss: number | null;
  largestWin: number | null;
  /** Below 0; null when no trade lost. */
  largestLoss: number | null;
  /** Largest fall of cumulative net P&L below its highest point so far, in money; the curve starts at 0 and trades are taken in the order they closed. 0 = it never fell. */
  maxDrawdown: number;
  /** YYYY-MM-DD of the first open and of the last close, on the report's clock. */
  from: string;
  to: string;
  /** Most trades first. */
  bySymbol: Segment[];
  /** Monday to Sunday by the day the trade was opened; days without trades are left out. */
  byWeekday: Segment[];
  /** `08:00` = opened from 08:00 to 08:59; hours without trades are left out. */
  byHour: Segment[];
}

interface Sums {
  trades: number;
  wins: number;
  losses: number;
  net: number;
  grossProfit: number;
  grossLoss: number;
}

const noSums = (): Sums => ({ trades: 0, wins: 0, losses: 0, net: 0, grossProfit: 0, grossLoss: 0 });

function add(s: Sums, net: number): void {
  s.trades++;
  s.net += net;
  if (net > 0) {
    s.wins++;
    s.grossProfit += net;
  } else if (net < 0) {
    s.losses++;
    s.grossLoss -= net;
  }
}

function tally(s: Sums): Tally {
  const rate = winRate({ wins: s.wins, losses: s.losses, zero: s.trades - s.wins - s.losses });
  const factor = profitFactor(round2(s.grossProfit), round2(s.grossLoss));
  return {
    trades: s.trades,
    wins: s.wins,
    losses: s.losses,
    net: round2(s.net),
    winRatePct: rate.status === 'ok' ? rate.winRatePct : 0,
    profitFactor: factor.status === 'ok' ? factor.profitFactor : null,
  };
}

function segments(groups: Map<string, Sums>): Segment[] {
  return [...groups].map(([key, s]) => ({ key, ...tally(s) }));
}

function into(groups: Map<string, Sums>, key: string, net: number): void {
  let s = groups.get(key);
  if (!s) groups.set(key, (s = noSums()));
  add(s, net);
}

export function maxDrawdown(netInCloseOrder: number[]): number {
  let equity = 0;
  let peak = 0;
  let worst = 0;
  for (const net of netInCloseOrder) {
    equity += net;
    if (equity > peak) peak = equity;
    if (peak - equity > worst) worst = peak - equity;
  }
  return round2(worst);
}

const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
const pad = (n: number) => String(n).padStart(2, '0');

/** `trades` must not be empty. */
export function reportStats(trades: ReportTrade[]): ReportStats {
  const all = noSums();
  const bySymbol = new Map<string, Sums>();
  const byWeekday = new Map<string, Sums>();
  const byHour = new Map<string, Sums>();
  let largestWin: number | null = null;
  let largestLoss: number | null = null;
  let from = trades[0].openTime;
  let to = trades[0].closeTime;

  for (const t of trades) {
    add(all, t.net);
    const opened = new Date(t.openTime);
    into(bySymbol, t.symbol, t.net);
    into(byWeekday, String(opened.getUTCDay()), t.net);
    into(byHour, `${pad(opened.getUTCHours())}:00`, t.net);
    if (t.net > 0 && (largestWin === null || t.net > largestWin)) largestWin = t.net;
    if (t.net < 0 && (largestLoss === null || t.net < largestLoss)) largestLoss = t.net;
    if (t.openTime < from) from = t.openTime;
    if (t.closeTime > to) to = t.closeTime;
  }

  const closeOrder = [...trades].sort((a, b) => (a.closeTime < b.closeTime ? -1 : a.closeTime > b.closeTime ? 1 : 0));
  const days = segments(byWeekday);
  return {
    ...tally(all),
    expectancy: round2(all.net / all.trades),
    avgWin: all.wins ? round2(all.grossProfit / all.wins) : null,
    avgLoss: all.losses ? round2(all.grossLoss / all.losses) : null,
    largestWin,
    largestLoss,
    maxDrawdown: maxDrawdown(closeOrder.map((t) => t.net)),
    from: from.slice(0, 10),
    to: to.slice(0, 10),
    bySymbol: segments(bySymbol).sort((a, b) => b.trades - a.trades || a.key.localeCompare(b.key)),
    byWeekday: MONDAY_FIRST.flatMap((d) => days.filter((s) => s.key === String(d)).map((s) => ({ ...s, key: WEEKDAY_NAMES[d] }))),
    byHour: segments(byHour).sort((a, b) => a.key.localeCompare(b.key)),
  };
}
