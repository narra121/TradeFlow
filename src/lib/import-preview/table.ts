// Vendored from JournalAWSSetup src/features/import/table.ts at commit 3195a83: the helpers the MetaTrader parser uses; keep in step.

export const normHeader = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Parses numbers as brokers print them: "1,23,456.50", "1 234.56", "(12.30)" negative, "₹ 1,200", "-",
 * trailing "%". Empty / "-" → null.
 */
export function num(v: string | number | null | undefined): number | null {
  if (v == null) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = v.trim();
  if (!s || s === '-' || s === '--') return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[₹$€£%\s]|INR|USD|Rs\.?/gi, '').replace(/,/g, '');
  if (s.endsWith('-')) {
    neg = !neg;
    s = s.slice(0, -1);
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? (neg ? -n : n) : null;
}

const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };

export interface LocalDateTime {
  y: number;
  mo: number;
  d: number;
  h: number;
  mi: number;
  s: number;
}

/** Order of the parts in a numeric date such as 03/04/26. */
export type DateOrder = 'dmy' | 'mdy';

/**
 * Wall-clock date/time in the formats Indian brokers and MetaTrader use (no zone):
 * 2026-04-03, 2026-04-03T09:20:33, 2026-04-03 09:20:33, 2026.04.03 09:20, 03-04-2026, 03/04/2026, 03/04/26 (day first
 * unless `order` is 'mdy'), 03-Apr-2026, 03 Apr 2026, "Apr 03, 2026 09:20 AM", with optional AM/PM. `time` may be given separately.
 */
export function parseLocalDateTime(date: string, time = '', order: DateOrder = 'dmy'): LocalDateTime | null {
  const s = `${date} ${time}`.trim().replace(/\s+/g, ' ');
  let y: number, mo: number, d: number;
  let rest = '';
  let m: RegExpExecArray | null;
  if ((m = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})[T ]?(.*)$/.exec(s))) {
    y = +m[1]; mo = +m[2]; d = +m[3]; rest = m[4];
  } else if ((m = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4}|\d{2}(?!\d))[T ]?(.*)$/.exec(s))) {
    // Month first only in the two-digit-year form a spreadsheet writes (8/27/26); four-digit years stay day first.
    [d, mo] = order === 'mdy' && m[3].length === 2 ? [+m[2], +m[1]] : [+m[1], +m[2]];
    y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; rest = m[4];
  } else if ((m = /^(\d{1,2})[- ]([A-Za-z]{3,4})[a-z]*[- ,]+(\d{2,4})[T ]?(.*)$/.exec(s))) {
    d = +m[1]; mo = MONTHS[m[2].toLowerCase()] ?? 0; y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; rest = m[4];
  } else if ((m = /^([A-Za-z]{3,4})[a-z]* (\d{1,2}),? (\d{4})[T ]?(.*)$/.exec(s))) {
    mo = MONTHS[m[1].toLowerCase()] ?? 0; d = +m[2]; y = +m[3]; rest = m[4];
  } else return null;
  if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y >= 1990 && y <= 2100)) return null;
  let h = 0, mi = 0, sec = 0;
  const t = /(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?\s*([AaPp][Mm])?/.exec(rest);
  if (t) {
    h = +t[1]; mi = +t[2]; sec = t[3] ? +t[3] : 0;
    const ap = t[4]?.toLowerCase();
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
  }
  if (h > 23 || mi > 59 || sec > 59) return null;
  return { y, mo, d, h, mi, s: sec };
}

/** Wall-clock time at `offsetMinutes` east of UTC → UTC ISO string ('…Z'). */
export function toUtcIso(t: LocalDateTime, offsetMinutes: number): string {
  const ms = Date.UTC(t.y, t.mo - 1, t.d, t.h, t.mi, t.s) - offsetMinutes * 60000;
  return new Date(ms).toISOString();
}
