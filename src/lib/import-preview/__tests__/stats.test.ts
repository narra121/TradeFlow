import { describe, expect, it } from 'vitest';
import type { ReportTrade } from '../readReport';
import { SAMPLE_REPORT } from '../sample';
import { maxDrawdown, reportStats } from '../stats';

const t = (open: string, close: string, symbol: string, net: number): ReportTrade => ({ symbol, openTime: `${open}:00.000Z`, closeTime: `${close}:00.000Z`, net });

const TRADES = [
  t('2026-04-06T08:15', '2026-04-06T09:00', 'EURUSD', 100),
  t('2026-04-06T08:45', '2026-04-08T12:00', 'XAUUSD', 60),
  t('2026-04-06T10:00', '2026-04-06T11:00', 'EURUSD', -50),
  t('2026-04-07T14:05', '2026-04-07T15:00', 'GBPUSD', 30),
  t('2026-04-07T14:55', '2026-04-07T16:00', 'EURUSD', -80),
  t('2026-04-12T23:30', '2026-04-13T01:00', 'GBPUSD', 0),
];

describe('reportStats', () => {
  const s = reportStats(TRADES);

  it('counts wins, losses and trades at zero, and works the ratios out on net P&L', () => {
    expect(s).toMatchObject({ trades: 6, wins: 3, losses: 2, net: 60, winRatePct: 50, expectancy: 10, avgWin: 63.33, avgLoss: 65, largestWin: 100, largestLoss: -80 });
    expect(s.profitFactor).toBeCloseTo(190 / 130, 10);
    expect([s.from, s.to]).toEqual(['2026-04-06', '2026-04-13']);
  });

  it('measures drawdown on the order the trades closed, not the order they opened', () => {
    // Close order: +100, −50, +30, −80, +60, 0 → running total 100, 50, 80, 0, 60, 60: the fall from 100 to 0.
    expect(s.maxDrawdown).toBe(100);
    expect(maxDrawdown([-20, -30, 100, -10])).toBe(50);
    expect(maxDrawdown([10, 20])).toBe(0);
  });

  it('groups by symbol with the most traded first', () => {
    expect(s.bySymbol.map((x) => [x.key, x.trades, x.net])).toEqual([['EURUSD', 3, -30], ['GBPUSD', 2, 30], ['XAUUSD', 1, 60]]);
    expect(s.bySymbol[0].winRatePct).toBeCloseTo(100 / 3, 10);
    expect(s.bySymbol[0].profitFactor).toBeCloseTo(100 / 130, 10);
  });

  it('takes weekday and hour from the open time on the report clock, Monday first', () => {
    expect(s.byWeekday.map((x) => [x.key, x.trades])).toEqual([['Monday', 3], ['Tuesday', 2], ['Sunday', 1]]);
    expect(s.byHour.map((x) => [x.key, x.trades])).toEqual([['08:00', 2], ['10:00', 1], ['14:00', 2], ['23:00', 1]]);
  });

  it('has no profit factor without a losing trade and no averages for a side that is empty', () => {
    const wins = reportStats([TRADES[0], TRADES[1]]);
    expect(wins).toMatchObject({ profitFactor: null, avgLoss: null, largestLoss: null, winRatePct: 100, maxDrawdown: 0 });
    const flat = reportStats([TRADES[5]]);
    expect(flat).toMatchObject({ trades: 1, wins: 0, losses: 0, net: 0, winRatePct: 0, profitFactor: null, avgWin: null, largestWin: null });
  });

  it('the built-in sample adds up', () => {
    const sample = reportStats(SAMPLE_REPORT.trades);
    expect(sample).toMatchObject({ trades: 32, wins: 16, losses: 15, net: 333.9, winRatePct: 50, expectancy: 10.43, maxDrawdown: 156.4 });
    for (const group of [sample.bySymbol, sample.byWeekday, sample.byHour]) {
      expect(group.reduce((n, x) => n + x.trades, 0)).toBe(32);
      expect(Math.round(group.reduce((n, x) => n + x.net, 0) * 100) / 100).toBe(333.9);
    }
  });
});
