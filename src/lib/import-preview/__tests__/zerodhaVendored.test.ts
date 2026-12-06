// The csv, table and symbol cases are vendored from tradequt-broker-parsers tests/readers.test.ts and tests/symbols.test.ts at commit
// d070445 (the same code as the backend, packaged); the xlsx cases are left out. The Zerodha case follows the backend's
// src/features/import/__tests__/parsers.test.ts at commit 3195a83.
import { describe, expect, it } from 'vitest';
import { parseCsv, sniffDelimiter } from '../csv';
import { zerodha } from '../parsers/zerodha';
import { parseIndianSymbol } from '../symbols';
import { cellGetter, findHeaderRow, istDate, num, parseLocalDateTime, toUtcIso } from '../table';
import type { Tabular } from '../types';
import { ZERODHA_FIXTURE_CSV } from './zerodhaFixture';

describe('csv', () => {
  it('quotes, doubled quotes, embedded newline and comma, BOM, CRLF', () => {
    const rows = parseCsv('﻿a,b,c\r\n"x, y","he said ""hi""","multi\nline"\r\n\r\n1,2,3');
    expect(rows).toEqual([['a', 'b', 'c'], ['x, y', 'he said "hi"', 'multi\nline'], ['1', '2', '3']]);
  });
  it('a quote that never closes does not swallow the rest of the file', () => {
    const rows = parseCsv('a,b,c\n1,"stray note,3\n4,5,6\n7,8,9', ',');
    expect(rows).toEqual([['a', 'b', 'c'], ['1', '"stray note', '3'], ['4', '5', '6'], ['7', '8', '9']]);
  });
  it('quotes that do close are untouched even when a later one does not', () => {
    const rows = parseCsv('a,b\n"x,y",2\n3,"open\n4,5', ',');
    expect(rows).toEqual([['a', 'b'], ['x,y', '2'], ['3', '"open'], ['4', '5']]);
  });
  it('a hostile file of many stray quotes is read in linear time', () => {
    const t0 = performance.now();
    parseCsv('x,"'.repeat(200_000), ',');
    expect(performance.now() - t0).toBeLessThan(1500);
  });
  it('sniffs ; and tab delimiters', () => {
    expect(sniffDelimiter('a;b;c\n1;2,5;3')).toBe(';');
    expect(sniffDelimiter('a\tb\n1\t2')).toBe('\t');
  });
});

describe('table helpers', () => {
  it('finds header after preamble and reads by alias', () => {
    const rows = [['Client ID', 'AB1234'], [], ['Symbol', 'Trade Date', 'Qty.'], ['INFY', '2026-04-03', '10']];
    const m = findHeaderRow(rows.filter((r) => r.length), ['symbol', 'trade date'])!;
    expect(m.index).toBe(1);
    const get = cellGetter(m, ['INFY', '2026-04-03', '10']);
    expect(get('quantity', 'Qty.')).toBe('10');
  });
  it('parses Indian number formats', () => {
    expect(num('1,23,456.50')).toBe(123456.5);
    expect(num('1 234.56')).toBe(1234.56);
    expect(num('(12.30)')).toBe(-12.3);
    expect(num('₹ 1,200')).toBe(1200);
    expect(num('-')).toBeNull();
    expect(num('12.5-')).toBe(-12.5);
    expect(num('abc')).toBeNull();
  });
  it('parses dates in broker formats and converts IST to UTC', () => {
    const cases: [string, string, string][] = [
      ['2026-04-03T09:20:33', '', '2026-04-03T03:50:33.000Z'],
      ['2026.04.03 09:20', '', '2026-04-03T03:50:00.000Z'],
      ['03-04-2026', '09:20:33', '2026-04-03T03:50:33.000Z'],
      ['03/04/2026 03:20:33 PM', '', '2026-04-03T09:50:33.000Z'],
      ['03-Apr-2026 12:05 AM', '', '2026-04-02T18:35:00.000Z'],
      ['Apr 03, 2026 09:20 AM', '', '2026-04-03T03:50:00.000Z'],
    ];
    for (const [d, t, want] of cases) expect(toUtcIso(parseLocalDateTime(d, t)!, 330)).toBe(want);
    expect(parseLocalDateTime('2026-13-01')).toBeNull();
  });
  it('reads the IST calendar day of an instant, whatever the machine clock is', () => {
    expect(istDate('2026-04-02T18:35:00.000Z')).toBe('2026-04-03');
    expect(istDate('2026-04-03T18:29:59.000Z')).toBe('2026-04-03');
  });
});

describe('parseIndianSymbol', () => {
  it('weekly options: month digit or O/N/D, day in the symbol', () => {
    expect(parseIndianSymbol('NIFTY2641324000CE')).toMatchObject({ assetClass: 'options', underlying: 'NIFTY', optionType: 'call', strike: 24000, expiry: '2026-04-13' });
    expect(parseIndianSymbol('BANKNIFTY2640750000PE')).toMatchObject({ underlying: 'BANKNIFTY', optionType: 'put', strike: 50000, expiry: '2026-04-07' });
    expect(parseIndianSymbol('NIFTY26O1424000CE').expiry).toBe('2026-10-14');
  });

  it('monthly options and futures expire on the last day of the month', () => {
    expect(parseIndianSymbol('NIFTY26APR24000CE')).toMatchObject({ assetClass: 'options', optionType: 'call', strike: 24000, expiry: '2026-04-30' });
    expect(parseIndianSymbol('nifty26feb23500pe')).toMatchObject({ optionType: 'put', expiry: '2026-02-28' });
    expect(parseIndianSymbol('NIFTY26APRFUT')).toMatchObject({ assetClass: 'futures', underlying: 'NIFTY', expiry: '2026-04-30' });
  });

  it('MCX futures are commodities; equities follow the segment', () => {
    expect(parseIndianSymbol('CRUDEOIL26APRFUT', 'MCX').assetClass).toBe('commodity');
    expect(parseIndianSymbol('CRUDEOIL26APRFUT', undefined, 'COM').assetClass).toBe('commodity');
    expect(parseIndianSymbol('INFY', 'NSE', 'EQ')).toEqual({ symbol: 'INFY', exchange: 'NSE', assetClass: 'stock' });
    expect(parseIndianSymbol('USDINR', 'CDS', 'CDS').assetClass).toBe('futures');
  });
});

describe('Zerodha tradebook layout', () => {
  const table = (text: string): Tabular => ({ kind: 'csv', fileName: 'tradebook.csv', sheets: [{ name: 'csv', rows: parseCsv(text) }] });
  const parse = (text: string) => {
    const out = zerodha.parse(table(text), { utcOffsetMinutes: 330, warnings: [] });
    if (out.kind !== 'fills') throw new Error(`parsed as ${out.kind}`);
    return out;
  };

  it('recognises the header and nothing else', () => {
    expect(zerodha.detect(table(ZERODHA_FIXTURE_CSV))).toBeGreaterThan(0);
    expect(zerodha.detect(table('Date,Time,Name,Buy/Sell,Trade Price,Trade No\n01-04-2026,09:20,INFY,B,1500,1'))).toBe(0);
    expect(zerodha.detect(table('symbol,quantity,price\nINFY,10,1500'))).toBe(0);
  });

  it('reads every execution with its side, quantity, price, ids and IST time as UTC', () => {
    const out = parse(ZERODHA_FIXTURE_CSV);
    expect(out.skipped).toBe(0);
    expect(out.fills).toHaveLength(8);
    expect(out.fills[0]).toEqual({
      symbol: 'INFY',
      exchange: 'NSE',
      assetClass: 'stock',
      isin: 'INE009A01021',
      side: 'BUY',
      quantity: 10,
      price: 1500,
      time: '2026-04-07T03:50:33.000Z',
      tradeId: '41000001',
      orderId: '1300000000100001',
    });
    expect(out.fills[5]).toMatchObject({ symbol: 'NIFTY2641324000CE', assetClass: 'options', underlying: 'NIFTY', optionType: 'call', strike: 24000, expiry: '2026-04-13', side: 'BUY', quantity: 75, price: 120.5 });
    expect(out.fills[7]).toMatchObject({ symbol: 'NIFTY26APRFUT', assetClass: 'futures', underlying: 'NIFTY', side: 'BUY' });
  });

  it('skips a repeated trade id, a row with no side and a row with no quantity, and falls back to trade_date without a time', () => {
    const header = ZERODHA_FIXTURE_CSV.split('\n')[0];
    const out = parse(
      [
        header,
        'INFY,INE009A01021,2026-04-07,NSE,EQ,EQ,buy,false,10,1500.00,41000001,1300000000100001,2026-04-07T09:20:33',
        'INFY,INE009A01021,2026-04-07,NSE,EQ,EQ,buy,false,10,1500.00,41000001,1300000000100001,2026-04-07T09:20:33',
        'INFY,INE009A01021,2026-04-07,NSE,EQ,EQ,,false,10,1500.00,41000002,1300000000100002,2026-04-07T09:21:00',
        'INFY,INE009A01021,2026-04-07,NSE,EQ,EQ,sell,false,0,1500.00,41000003,1300000000100003,2026-04-07T09:22:00',
        'INFY,INE009A01021,2026-04-08,NSE,EQ,EQ,sell,false,10,1510.00,41000004,1300000000100004,',
      ].join('\n'),
    );
    expect(out.fills.map((f) => f.tradeId)).toEqual(['41000001', '41000004']);
    expect(out.skipped).toBe(3);
    expect(out.fills[1].time).toBe('2026-04-07T18:30:00.000Z');
  });
});
