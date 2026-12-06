/**
 * Reads a MetaTrader history report in the browser for the public analyzer (/resources/mt5-report-analyzer). It follows
 * the journal's importer (JournalAWSSetup src/features/import: decode.ts, detect.ts and closedToTrade in service.ts), so
 * the trades counted here are the trades the Import page saves from the same file.
 */
import { computePnl } from '../pnl';
import type { Row } from './csv';
import { htmlRows } from './html';
import { mt4, mt5 } from './parsers/mt';
import type { Tabular } from './types';
import { FileFormatError, MAX_ROWS, readXlsx } from './xlsx';

export { FileFormatError };

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
/** Per-file limits of the journal's Import page: MAX_FILE_BYTES in the backend's decode.ts and MAX_TRADES in its service.ts. */
export const IMPORT_MAX_BYTES = 4 * 1024 * 1024;
export const IMPORT_MAX_TRADES = 5000;

export interface ReportTrade {
  symbol: string;
  /** The report's own (broker server) clock written as a UTC instant: read it with getUTC* only, never in a local zone. */
  openTime: string;
  closeTime: string;
  /** Profit + commission + taxes + swap, in the account currency. */
  net: number;
}

export interface Report {
  platform: 'mt4' | 'mt5';
  /** Three-letter code from the report header; undefined when the header does not state one. */
  currency?: string;
  /** Oldest open first. Never empty. */
  trades: ReportTrade[];
  /** Rows of the closed-trades table that are not a complete trade, or that repeat a ticket already counted. */
  skipped: number;
}

const PARSERS = [
  { id: 'mt4', parser: mt4 },
  { id: 'mt5', parser: mt5 },
] as const;

function decodeText(buf: Uint8Array): string {
  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) return new TextDecoder('utf-16le').decode(buf.subarray(2));
  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) return new TextDecoder('utf-16be').decode(buf.subarray(2));
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return new TextDecoder().decode(buf.subarray(3));
  // UTF-16LE without BOM: ASCII text has a zero in every odd byte.
  if (buf.length >= 8 && buf[1] === 0 && buf[3] === 0 && buf[5] === 0 && buf[7] === 0) return new TextDecoder('utf-16le').decode(buf);
  return new TextDecoder().decode(buf);
}

/** MT4 prints "Currency: USD" above the table; MT5 prints "Account: 12345 (USD, Server, real, Hedge)". */
function headerCurrency(rows: Row[]): string | undefined {
  for (const r of rows.slice(0, 40)) {
    const line = r.join(' ');
    const m = /\bCurrency:\s*([A-Z]{3})\b/.exec(line) ?? /\bAccount:\s*\d+\s*\(([A-Z]{3})\b/.exec(line);
    if (m) return m[1];
  }
  return undefined;
}

/** Throws FileFormatError, with a message fit to show, for anything that is not a readable MT4 or MT5 report with closed trades. */
export async function readReport(file: File): Promise<Report> {
  if (!file.size) throw new FileFormatError('The file is empty.');
  if (file.size > MAX_FILE_BYTES) throw new FileFormatError('The file is larger than 10 MB. Export a shorter date range.');
  const bytes = new Uint8Array(await file.arrayBuffer());

  let table: Tabular;
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    table = { kind: 'xlsx', fileName: file.name, sheets: await readXlsx(bytes) };
  } else {
    const text = decodeText(bytes);
    if (!/<\s*(table|tr)\b/i.test(text.slice(0, 200_000))) {
      throw new FileFormatError('This is not a MetaTrader report. Choose the MT4 Detailed Report (HTML) or the MT5 history report (HTML or XLSX).');
    }
    table = { kind: 'html', fileName: file.name, sheets: [{ name: 'html', rows: htmlRows(text) }] };
  }
  if (table.sheets.reduce((n, s) => n + s.rows.length, 0) > MAX_ROWS) {
    throw new FileFormatError(`The file has more than ${MAX_ROWS} rows. Export a shorter date range.`);
  }

  // Both parsers score the same, and the importer's detection keeps the first match in this order.
  const match = PARSERS.find((p) => p.parser.detect(table) > 0);
  const out = match?.parser.parse(table, { utcOffsetMinutes: 0, warnings: [] });
  if (!match || out?.kind !== 'closed') {
    throw new FileFormatError(
      'No closed-trades table was found in this file. Use the MT4 Detailed Report or the MT5 history report, saved from a terminal set to English.',
    );
  }

  const seen = new Set<string>();
  const trades: ReportTrade[] = [];
  for (const c of out.trades) {
    if (seen.has(c.externalId)) continue;
    seen.add(c.externalId);
    const { netPnl } = computePnl({
      side: c.side, quantity: c.quantity, entryPrice: c.entryPrice, exitPrice: c.exitPrice,
      multiplier: c.contractMultiplier, fees: c.fees ?? 0, grossOverride: c.grossProfit,
    });
    trades.push({ symbol: c.symbol, openTime: c.openTime, closeTime: c.closeTime, net: netPnl });
  }
  if (!trades.length) throw new FileFormatError('This report has no closed trades. Export a period in which positions were closed.');
  trades.sort((a, b) => (a.openTime < b.openTime ? -1 : a.openTime > b.openTime ? 1 : 0));

  return {
    platform: match.id,
    currency: table.sheets.map((s) => headerCurrency(s.rows)).find(Boolean),
    trades,
    skipped: out.skipped + (out.trades.length - trades.length),
  };
}
