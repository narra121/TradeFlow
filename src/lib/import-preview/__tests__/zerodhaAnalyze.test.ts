import { describe, expect, it } from 'vitest';
import { estimateCharges, readTradebook, statsOf, summarize, type RoundTrip, type Tradebook } from '../zerodhaAnalyze';
import { TRADEBOOK_MAX_BYTES } from '../zerodhaDecode';
import { SAMPLE_TRADEBOOK_CSV } from '../zerodhaSample';
import { ZERODHA_FIXTURE_CSV } from './zerodhaFixture';

const bytes = (text: string) => new TextEncoder().encode(text);
const HEADER = 'symbol,isin,trade_date,exchange,segment,series,trade_type,auction,quantity,price,trade_id,order_id,order_execution_time';

let seq = 0;
/** One tradebook row; `when` is IST, "2026-04-09 09:45". */
function row(symbol: string, side: 'buy' | 'sell', quantity: number, price: number, when: string, opts: { exchange?: string; segment?: string; order?: string } = {}): string {
  const id = ++seq;
  const [date, time] = when.split(' ');
  return [symbol, '', date, opts.exchange ?? 'NSE', opts.segment ?? 'EQ', '', side, 'false', quantity, price, 70000000 + id, opts.order ?? 1900000000000000 + id, `${date}T${time}:00`].join(',');
}
const fo = { segment: 'FO' };

function read(...rows: string[]): Tradebook {
  const out = readTradebook(bytes([HEADER, ...rows].join('\n')));
  if (out.status !== 'ok') throw new Error(out.message);
  return out.book;
}
const errorOf = (input: Uint8Array): string => {
  const out = readTradebook(input);
  return out.status === 'error' ? out.message : 'ok';
};
const trip = (book: Tradebook, symbol: string): RoundTrip => book.trips.find((t) => t.symbol === symbol)!;

describe('readTradebook: files it refuses', () => {
  it('an empty file, an oversized file and an Excel file', () => {
    expect(errorOf(new Uint8Array(0))).toBe('The file is empty.');
    expect(errorOf(new Uint8Array(TRADEBOOK_MAX_BYTES + 1))).toMatch(/larger than 10 MB/);
    expect(errorOf(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]))).toMatch(/Excel \(XLSX\) file.*pick CSV beside the Download button/);
  });

  it('a CSV that is not a tradebook, without repeating what the file holds', () => {
    const message = errorOf(bytes('Symbol,ISIN,Quantity,Buy Value,Sell Value,Realized P&L\nSECRETCO,INE000000000,10,1000,1100,100'));
    expect(message).toMatch(/does not look like a Zerodha Console tradebook/);
    expect(message).not.toMatch(/SECRETCO/);
    expect(errorOf(bytes('<html><body><table><tr><td>x</td></tr></table></body></html>'))).toMatch(/does not look like a Zerodha Console tradebook/);
  });

  it('a tradebook header with no executions under it, and a file of currency or commodity trades only', () => {
    expect(errorOf(bytes(HEADER))).toMatch(/no executions could be read/);
    const other = [row('CRUDEOIL26APRFUT', 'buy', 1, 6200, '2026-04-09 10:00', { exchange: 'MCX', segment: 'COM' }), row('USDINR26APRFUT', 'buy', 1, 84.5, '2026-04-09 10:05', { exchange: 'CDS', segment: 'CDS' })];
    expect(errorOf(bytes([HEADER, ...other].join('\n')))).toMatch(/only currency or commodity trades/);
  });
});

describe('readTradebook: the backend fixture', () => {
  const out = readTradebook(bytes(ZERODHA_FIXTURE_CSV));
  const book = out.status === 'ok' ? out.book : null;

  it('finds the same three round trips, gross P&L, open position and unmatched sale as the importer', () => {
    expect(out.status).toBe('ok');
    expect(book!.trips.map((t) => [t.symbol, t.segment, t.side, t.grossPnl])).toEqual([
      ['INFY', 'equity-intraday', 'long', 100],
      ['NIFTY2641324000CE', 'options', 'long', 2231.25],
      ['RELIANCE', 'equity-delivery', 'long', 100],
    ]);
    expect(book).toMatchObject({ fills: 8, firstDate: '2026-04-06', lastDate: '2026-04-09', skippedRows: 0, otherSegmentFills: 0, openPositions: 1, unmatchedFills: 1, expiredClosed: 0 });
    expect(summarize(book!, 20).stats.grossPnl).toBe(2431.25);
  });

  it('dates each round trip by its IST days and keeps average prices', () => {
    expect(trip(book!, 'RELIANCE')).toMatchObject({ openDate: '2026-04-06', closeDate: '2026-04-09', quantity: 5, entryPrice: 1400, exitPrice: 1420, underlying: 'RELIANCE' });
    expect(trip(book!, 'NIFTY2641324000CE')).toMatchObject({ openDate: '2026-04-08', closeDate: '2026-04-08', quantity: 75, entryPrice: 120.5, exitPrice: 150.25, underlying: 'NIFTY', expired: false });
  });

  it('estimates the option trade at the importer\'s ₹72.90 and leaves the equity trades without an estimate', () => {
    // Importer (parsers.test.ts): brokerage 40, STT 16.90, exchange 7.21, SEBI 0.02, stamp 0.27, GST 8.50 = 72.90.
    const report = summarize(book!, 20);
    const charges = report.tripCharges[book!.trips.findIndex((t) => t.symbol === 'NIFTY2641324000CE')]!;
    expect(charges).toMatchObject({ total: 72.9, complete: true });
    expect(charges.parts).toEqual({ brokerage: 40, stt: 16.9, exchange: 7.21, ipft: 0, sebi: 0.02, stamp: 0.27, gst: 8.5 });
    expect(report.tripCharges.filter((c) => c === null)).toHaveLength(2);
    expect(report.charges).toMatchObject({ trades: 1, total: 72.9, partial: false, net: 2358.35 });
  });
});

describe('readTradebook: matching', () => {
  it('pairs first in, first out, and a sell larger than the position opens a short', () => {
    const book = read(
      row('NIFTY26APRFUT', 'buy', 75, 24000, '2026-04-06 09:30', fo),
      row('NIFTY26APRFUT', 'buy', 75, 24100, '2026-04-06 10:00', fo),
      row('NIFTY26APRFUT', 'sell', 225, 24200, '2026-04-07 09:30', fo),
      row('NIFTY26APRFUT', 'buy', 75, 24150, '2026-04-08 09:30', fo),
    );
    expect(book.trips.map((t) => [t.side, t.quantity, t.entryPrice, t.exitPrice, t.grossPnl])).toEqual([
      ['long', 150, 24050, 24200, 22500],
      ['short', 75, 24200, 24150, 3750],
    ]);
    expect(book.openPositions).toBe(0);
  });

  it('keeps a short-first option and a short future held overnight, in rupees', () => {
    const book = read(
      row('NIFTY2640724000PE', 'sell', 75, 80, '2026-04-06 09:30', fo),
      row('NIFTY2640724000PE', 'buy', 75, 95.5, '2026-04-06 14:00', fo),
      row('BANKNIFTY26APRFUT', 'sell', 30, 52000, '2026-04-06 10:00', fo),
      row('BANKNIFTY26APRFUT', 'buy', 30, 51800, '2026-04-08 10:00', fo),
    );
    expect(trip(book, 'NIFTY2640724000PE')).toMatchObject({ side: 'short', segment: 'options', grossPnl: -1162.5 });
    expect(trip(book, 'BANKNIFTY26APRFUT')).toMatchObject({ side: 'short', segment: 'futures', grossPnl: 6000, openDate: '2026-04-06', closeDate: '2026-04-08' });
    expect(book.unmatchedFills).toBe(0);
  });

  it('counts an open position, a sale of shares bought before the file and a bought option that expired, separately', () => {
    const book = read(
      row('SBIN', 'buy', 10, 800, '2026-04-06 09:30'),
      row('ITC', 'sell', 50, 410, '2026-04-06 10:00'),
      row('NIFTY2640724500CE', 'buy', 75, 10, '2026-04-06 11:00', fo),
      row('INFY', 'buy', 1, 1500, '2026-04-09 09:30'),
      row('INFY', 'sell', 1, 1501, '2026-04-09 09:40'),
    );
    expect(book).toMatchObject({ openPositions: 1, unmatchedFills: 1, expiredClosed: 1 });
    expect(book.trips.map((t) => t.symbol)).toEqual(['NIFTY2640724500CE', 'INFY']);
    expect(trip(book, 'NIFTY2640724500CE')).toMatchObject({ expired: true, exitPrice: 0, grossPnl: -750, closeDate: '2026-04-07' });
  });

  it('leaves currency and commodity rows out and says how many', () => {
    const book = read(
      row('INFY', 'buy', 1, 1500, '2026-04-09 09:30'),
      row('INFY', 'sell', 1, 1501, '2026-04-09 09:40'),
      row('CRUDEOIL26APRFUT', 'buy', 1, 6200, '2026-04-09 10:00', { exchange: 'MCX', segment: 'COM' }),
      row('CRUDEOIL26APRFUT', 'sell', 1, 6300, '2026-04-09 11:00', { exchange: 'MCX', segment: 'COM' }),
      row('USDINR26APRFUT', 'buy', 1, 84.5, '2026-04-09 10:05', { exchange: 'CDS', segment: 'CDS' }),
    );
    expect(book.trips.map((t) => t.symbol)).toEqual(['INFY']);
    expect(book).toMatchObject({ fills: 2, otherSegmentFills: 3 });
  });

  it('files an F&O row whose symbol it cannot read apart from futures and options', () => {
    const book = read(row('NIFTYNXT5026APR70000CE', 'buy', 25, 100, '2026-04-06 09:30', fo), row('NIFTYNXT5026APR70000CE', 'sell', 25, 110, '2026-04-06 10:30', fo));
    expect(book.trips[0]).toMatchObject({ segment: 'fo-other', grossPnl: 250 });
    expect(estimateCharges(book.trips, 20)).toEqual([null]);
  });

  it('reads a UTF-8 file with a byte-order mark and a UTF-16 file the same way', () => {
    const text = [HEADER, row('INFY', 'buy', 1, 1500, '2026-04-09 09:30'), row('INFY', 'sell', 1, 1501, '2026-04-09 09:40')].join('\r\n');
    const utf16 = new Uint8Array(2 + text.length * 2);
    utf16.set([0xff, 0xfe]);
    for (let i = 0; i < text.length; i++) utf16[2 + i * 2] = text.charCodeAt(i);
    for (const input of [bytes(`\uFEFF${text}`), utf16]) {
      const out = readTradebook(input);
      expect(out.status === 'ok' && out.book.trips.map((t) => t.grossPnl)).toEqual([1]);
    }
  });
});

describe('estimateCharges', () => {
  it('a futures round trip in April 2026, worked by hand', () => {
    const book = read(row('NIFTY26APRFUT', 'buy', 50, 24000, '2026-04-09 09:45', fo), row('NIFTY26APRFUT', 'sell', 50, 24120, '2026-04-10 10:00', fo));
    // Buy 12,00,000: brokerage 20 (0.03% is 360), NSE 0.0018299% 21.96, SEBI 1.20, stamp 0.002% 24.00, GST 18% × 43.1588 = 7.77.
    // Sell 12,06,000: brokerage 20, STT 0.05% 603.00, NSE 22.07, SEBI 1.21, GST 18% × 43.274594 = 7.79.
    const [c] = estimateCharges(book.trips, 20);
    expect(c!.parts).toEqual({ brokerage: 40, stt: 603, exchange: 44.03, ipft: 0, sebi: 2.41, stamp: 24, gst: 15.56 });
    expect(c).toMatchObject({ total: 729, complete: true });
  });

  it('futures brokerage is 0.03% of a small order, the typed amount for a large one, and options pay the typed amount', () => {
    const book = read(
      row('IDEA26APRFUT', 'buy', 4000, 7.5, '2026-04-09 09:45', fo),
      row('IDEA26APRFUT', 'sell', 4000, 7.6, '2026-04-09 10:00', fo),
      row('NIFTY2641324000CE', 'buy', 75, 1, '2026-04-09 09:50', fo),
      row('NIFTY2641324000CE', 'sell', 75, 1.2, '2026-04-09 10:05', fo),
    );
    const at = (perOrder: number) => estimateCharges(book.trips, perOrder).map((c) => c!.parts.brokerage);
    // Futures orders of 30,000 and 30,400: 0.03% is 9.00 and 9.12.
    expect(at(20)).toEqual([18.12, 40]);
    expect(at(5)).toEqual([10, 10]);
    expect(at(0)).toEqual([0, 0]);
    expect(at(Number.NaN)).toEqual([0, 0]);
  });

  it('charges an order once when two of its executions close different round trips', () => {
    const book = read(
      row('NIFTY2641324000CE', 'buy', 75, 100, '2026-04-09 09:30', { ...fo, order: 'A' }),
      row('NIFTY2641324000CE', 'sell', 75, 110, '2026-04-09 09:40', { ...fo, order: 'B' }),
      row('NIFTY2641324000CE', 'buy', 75, 100, '2026-04-09 09:50', { ...fo, order: 'A' }),
      row('NIFTY2641324000CE', 'sell', 75, 110, '2026-04-09 10:00', { ...fo, order: 'B' }),
    );
    expect(book.trips).toHaveLength(2);
    expect(estimateCharges(book.trips, 20).map((c) => c!.parts.brokerage)).toEqual([20, 20]);
  });

  it('marks a trade from before 1 October 2024 as partial: no exchange charge or GST in its total', () => {
    const book = read(row('NIFTY24SEPFUT', 'buy', 25, 25000, '2024-09-02 09:45', fo), row('NIFTY24SEPFUT', 'sell', 25, 25100, '2024-09-02 10:00', fo));
    const [c] = estimateCharges(book.trips, 20);
    expect(c).toMatchObject({ complete: false });
    expect(c!.parts).toMatchObject({ brokerage: 40, exchange: 0, gst: 0, stt: 78.44 });
    expect(summarize(book, 20).charges).toMatchObject({ partial: true });
  });

  it('gives no estimate for equity or for F&O on BSE', () => {
    const book = read(
      row('INFY', 'buy', 1, 1500, '2026-04-09 09:30'),
      row('INFY', 'sell', 1, 1501, '2026-04-09 09:40'),
      row('SENSEX2640977000CE', 'buy', 20, 100, '2026-04-09 09:30', { exchange: 'BSE', segment: 'FO' }),
      row('SENSEX2640977000CE', 'sell', 20, 120, '2026-04-09 09:45', { exchange: 'BSE', segment: 'FO' }),
    );
    expect(estimateCharges(book.trips, 20)).toEqual([null, null]);
    expect(summarize(book, 20).charges).toBeNull();
  });
});

describe('statsOf', () => {
  it('counts wins, losses and breakevens, and the ratios follow', () => {
    const s = statsOf([100, -50, 0, 200, -150]);
    expect(s).toMatchObject({ trades: 5, wins: 2, losses: 2, zero: 1, grossPnl: 100, winRatePct: 40, profitFactor: 1.5, avgWin: 150, avgLoss: 100, largestWin: 200, largestLoss: -150 });
  });

  it('measures drawdown from the highest running total, which starts at zero', () => {
    expect(statsOf([100, -50, -80, 200, -30]).maxDrawdown).toBe(130);
    expect(statsOf([-40, -60, 30]).maxDrawdown).toBe(100);
    expect(statsOf([10, 20]).maxDrawdown).toBe(0);
  });

  it('has no profit factor without a loss, no averages without trades, and no win rate for an empty list', () => {
    expect(statsOf([10, 20])).toMatchObject({ profitFactor: null, avgLoss: null, largestLoss: null, winRatePct: 100 });
    expect(statsOf([])).toMatchObject({ trades: 0, winRatePct: null, profitFactor: null, avgWin: null, grossPnl: 0, maxDrawdown: 0 });
  });

  it('does not let float residue turn a breakeven into a win', () => {
    const book = read(row('ABC', 'buy', 3, 0.1, '2026-04-09 09:30'), row('ABC', 'buy', 3, 0.2, '2026-04-09 09:31'), row('ABC', 'sell', 6, 0.15, '2026-04-09 09:40'));
    expect(book.trips[0].grossPnl).toBe(0);
    expect(summarize(book, 20).stats).toMatchObject({ wins: 0, losses: 0, zero: 1 });
  });
});

describe('the built-in sample', () => {
  const out = readTradebook(bytes(SAMPLE_TRADEBOOK_CSV));
  const book = out.status === 'ok' ? out.book : null;
  const report = book ? summarize(book, 20) : null;

  it('reads 30 executions into 14 round trips, with one open position, one unmatched sale and one expired option', () => {
    expect(out.status).toBe('ok');
    expect(book).toMatchObject({ fills: 30, firstDate: '2026-10-05', lastDate: '2026-10-16', skippedRows: 0, openPositions: 1, unmatchedFills: 1, expiredClosed: 1 });
    expect(book!.trips).toHaveLength(14);
    expect(trip(book!, 'NIFTY26O1325400CE')).toMatchObject({ expired: true, grossPnl: -780, closeDate: '2026-10-13' });
  });

  it('adds up to the figures worked out by hand', () => {
    expect(report!.stats).toEqual({
      trades: 14,
      wins: 7,
      losses: 7,
      zero: 0,
      grossPnl: 4871.75,
      winRatePct: 50,
      profitFactor: 11929.25 / 7057.5,
      avgWin: 1704.18,
      avgLoss: 1008.21,
      largestWin: 4420,
      largestLoss: -3380,
      maxDrawdown: 4490,
    });
  });

  it('splits by segment, by weekday of the close and by underlying', () => {
    expect(report!.bySegment.map((r) => [r.label, r.trades, r.winRatePct, r.grossPnl, r.chargedTrades])).toEqual([
      ['Equity intraday', 4, 50, 315, 0],
      ['Equity delivery', 2, 50, 790, 0],
      ['F&O futures', 2, 50, 1040, 2],
      ['F&O options', 6, 50, 2726.75, 6],
    ]);
    expect(report!.byWeekday.map((r) => [r.label, r.trades, r.grossPnl])).toEqual([
      ['Monday', 3, 4521.75],
      ['Tuesday', 5, -1040],
      ['Thursday', 3, -4490],
      ['Friday', 3, 5880],
    ]);
    expect(report!.byUnderlying.map((r) => [r.label, r.trades, r.grossPnl])).toEqual([
      ['NIFTY', 8, 3766.75],
      ['RELIANCE', 1, 1080],
      ['INFY', 2, 1005],
      ['TCS', 1, -360],
      ['ICICIBANK', 1, -330],
      ['HDFCBANK', 1, -290],
    ]);
  });

  it('estimates charges on the eight F&O round trips only, and the total is the sum of the trips', () => {
    const estimated = report!.tripCharges.filter((c) => c !== null);
    expect(estimated).toHaveLength(8);
    expect(report!.charges!.trades).toBe(8);
    expect(report!.charges!.partial).toBe(false);
    expect(report!.charges!.total).toBeCloseTo(estimated.reduce((sum, c) => sum + c!.total, 0), 2);
    expect(report!.charges!.net).toBeCloseTo(4871.75 - report!.charges!.total, 2);
    expect(report!.charges!.parts.brokerage).toBe(320);
  });
});
