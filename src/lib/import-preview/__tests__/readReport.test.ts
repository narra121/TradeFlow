import { describe, expect, it } from 'vitest';
import { FileFormatError, MAX_FILE_BYTES, readReport } from '../readReport';
import { fixtureFile, mt5Report, textFile } from './fixtures';

const total = (nets: { net: number }[]) => Math.round(nets.reduce((a, t) => a + t.net, 0) * 100) / 100;
const bySymbol = (r: Awaited<ReturnType<typeof readReport>>, symbol: string) => r.trades.find((t) => t.symbol === symbol)!;

// The expected figures are the ones the backend asserts for the same fixtures (JournalAWSSetup src/features/import/__tests__/parsers.test.ts).
describe('readReport: the importer fixtures read in the browser', () => {
  it('MT4 Detailed Report: costs are in net P&L, the balance row is not a trade, the currency comes from the header', async () => {
    const r = await readReport(fixtureFile('mt4.html'));
    expect(r).toMatchObject({ platform: 'mt4', currency: 'USD', skipped: 0 });
    expect(r.trades).toHaveLength(3);
    expect(bySymbol(r, 'EURUSD')).toEqual({ symbol: 'EURUSD', openTime: '2026-04-07T08:15:00.000Z', closeTime: '2026-04-07T10:30:00.000Z', net: 29.1 });
    expect(bySymbol(r, 'XAUUSD').net).toBe(-25.95);
  });

  it('keeps the report clock: 08:15 in the file is hour 8 whatever the time zone of the machine', async () => {
    const eur = bySymbol(await readReport(fixtureFile('mt4.html')), 'EURUSD');
    expect(new Date(eur.openTime).getUTCHours()).toBe(8);
    expect(new Date(eur.openTime).getUTCDay()).toBe(2);
  });

  it('MT5 history report (UTF-16LE HTML): broker suffix stripped, commission and swap in net P&L', async () => {
    const r = await readReport(fixtureFile('mt5.html'));
    expect(r.platform).toBe('mt5');
    expect(r.trades.map((t) => t.symbol)).toEqual(['EURUSD', 'GBPUSD', 'XAUUSD']);
    expect(bySymbol(r, 'GBPUSD').net).toBe(-41.75);
    expect(r.currency).toBeUndefined();
  });

  it('MT4 statement headed "Volume": a deleted pending order is not a trade, net equals the Closed P/L line', async () => {
    const r = await readReport(fixtureFile('mt4_volume.html'));
    expect(r).toMatchObject({ platform: 'mt4', skipped: 0 });
    expect(r.trades).toHaveLength(2);
    expect(total(r.trades)).toBe(111.3);
  });

  it('MT5 XLSX with UTF-16LE parts: inflated and read without Node APIs', async () => {
    const r = await readReport(fixtureFile('mt5.xlsx'));
    expect(r.platform).toBe('mt5');
    expect(r.trades).toHaveLength(2);
    expect(total(r.trades)).toBe(-16.05);
  });

  it('reads the currency from an MT5 account line', async () => {
    const html = mt5Report([['2026.04.07 09:00:00', '1', 'EURUSD', '10.00']]).replace(
      '<table>',
      '<table><tr><th colspan=3>Account:</th><th colspan=10><b>5012345 (EUR, Broker-Server, real, Hedge)</b></th></tr>',
    );
    expect((await readReport(textFile(html, 'r.html'))).currency).toBe('EUR');
  });

  it('counts a position number once, as the importer does, and reports the repeated row as skipped', async () => {
    const r = await readReport(
      textFile(
        mt5Report([
          ['2026.04.07 09:00:00', '700', 'EURUSD', '10.00'],
          ['2026.04.07 10:00:00', '700', 'EURUSD', '5.00'],
          ['2026.04.06 10:00:00', '701', 'GBPUSD', '-3.00'],
        ]),
        'r.html',
      ),
    );
    expect(r.trades.map((t) => [t.symbol, t.net])).toEqual([['GBPUSD', -3.5], ['EURUSD', 9.5]]);
    expect(r.skipped).toBe(1);
  });
});

describe('readReport: files it refuses', () => {
  const refused = async (file: File) => {
    const error = await readReport(file).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(FileFormatError);
    return (error as Error).message;
  };

  it('a CSV or any other text', async () => {
    expect(await refused(textFile('Ticket,Open Time,Type\n1,2026.04.07,buy\n', 'trades.csv'))).toMatch(/not a MetaTrader report/);
    expect(await refused(textFile('%PDF-1.7 binary', 'statement.pdf'))).toMatch(/not a MetaTrader report/);
  });

  it('an HTML page without the closed-trades table', async () => {
    expect(await refused(textFile('<table><tr><td>Symbol</td><td>Profit</td></tr><tr><td>EURUSD</td><td>1</td></tr></table>', 'page.html'))).toMatch(
      /No closed-trades table/,
    );
  });

  it('a report with no closed trades', async () => {
    expect(await refused(textFile(mt5Report([]), 'empty.html'))).toMatch(/no closed trades/);
  });

  it('an empty file and one over the size limit, before it is read', async () => {
    expect(await refused(textFile('', 'empty.html'))).toBe('The file is empty.');
    const big = textFile('x', 'big.html');
    Object.defineProperty(big, 'size', { value: MAX_FILE_BYTES + 1 });
    Object.defineProperty(big, 'arrayBuffer', { value: () => Promise.reject(new Error('must not be read')) });
    expect(await refused(big)).toMatch(/larger than 10 MB/);
  });

  it('a zip that is not a workbook, and a truncated one', async () => {
    const zip = new Uint8Array(64);
    zip.set([0x50, 0x4b, 0x03, 0x04]);
    expect(await refused(new File([zip], 'x.xlsx'))).toMatch(/XLSX/);
    const whole = new Uint8Array(await fixtureFile('mt5.xlsx').arrayBuffer());
    expect(await refused(new File([whole.subarray(0, whole.length - 40)], 'cut.xlsx'))).toMatch(/XLSX/);
  });
});
