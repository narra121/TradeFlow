// Vendored from JournalAWSSetup src/features/import/parsers/fills.ts at commit 3195a83: parseSide only; keep in step.
export function parseSide(v: string): 'BUY' | 'SELL' | null {
  const s = v.trim().toLowerCase();
  if (/^(b|buy|bought|long)$/.test(s)) return 'BUY';
  if (/^(s|sell|sold|short)$/.test(s)) return 'SELL';
  return null;
}
