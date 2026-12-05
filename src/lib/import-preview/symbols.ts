// Vendored from JournalAWSSetup src/features/import/symbols.ts at commit 3195a83: the MetaTrader symbol helpers only; keep in step.
import { pipSize } from '../pnl';
import type { AssetClass } from './types';

/** MetaTrader symbol → canonical (EURUSD.m, EURUSD#, EURUSD_i, EURUSD.pro, EURUSDm → EURUSD). */
export function normalizeMtSymbol(raw: string): string {
  let s = raw.trim().toUpperCase().replace(/[.#_-].*$/, '');
  if (/^[A-Z]{7}$/.test(s) && 'MCZ'.includes(s[6]) && pipSize(s.slice(0, 6)) != null) s = s.slice(0, 6);
  return s;
}

const PRECIOUS = /^(XAU|XAG)/;
/** Contract size used for P&L when a MetaTrader report gives volume in lots and profit is not authoritative. */
export function mtAssetClass(symbol: string): AssetClass {
  const s = symbol.toUpperCase();
  if (/^(BTC|ETH|LTC|XRP|SOL|DOGE|ADA|BNB)/.test(s)) return 'crypto';
  if (PRECIOUS.test(s) || /^(XTI|XBR|USOIL|UKOIL|WTI|BRENT|GOLD|SILVER)/.test(s)) return 'commodity';
  if (/^(US30|US500|US100|NAS100|SPX500|GER40|DE40|UK100|JP225|DJ30|NDX|SPX|DAX|FTSE)/.test(s)) return 'cfd';
  return /^[A-Z]{6}$/.test(s) ? 'forex' : 'cfd';
}
