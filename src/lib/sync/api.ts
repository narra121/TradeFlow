import { readApiError } from '@/lib/apiError';
import type { ConnectionView, SyncHistory, SyncPlatform } from './types';

/** A bound connection with no heartbeat for this long raises the stale-sync banner (CONTRACT §9). */
export const STALE_AFTER_MS = 24 * 60 * 60 * 1000;

export interface PlatformInfo {
  id: SyncPlatform;
  label: string;
  /** Public setup guide. */
  guide: string;
}

export const PLATFORMS: PlatformInfo[] = [
  { id: 'mt5', label: 'MetaTrader 5', guide: '/sync/mt5' },
  { id: 'mt4', label: 'MetaTrader 4', guide: '/sync/mt4' },
  { id: 'ctrader', label: 'cTrader', guide: '/sync/ctrader' },
  { id: 'quantower', label: 'Quantower', guide: '/sync/quantower' },
  { id: 'ninjatrader', label: 'NinjaTrader', guide: '/sync/ninjatrader' },
];

export const platformLabel = (id: SyncPlatform): string => PLATFORMS.find((p) => p.id === id)?.label ?? id;

/** New account → all history; an account that already has trades → only what is newer than its last import (CONTRACT §5). */
export function defaultHistory(account: { tradeCount?: number } | undefined): SyncHistory {
  return account && (account.tradeCount ?? 0) > 0 ? 'from_last_imported' : 'all';
}

export const HISTORY_OPTIONS: { value: SyncHistory; label: string }[] = [
  { value: 'all', label: 'All available' },
  { value: 'last_30_days', label: 'Last 30 days' },
  { value: 'from_last_imported', label: 'From the last imported trade' },
  { value: 'from_date', label: 'From a date' },
];

export const historyLabel = (h: SyncHistory): string => HISTORY_OPTIONS.find((o) => o.value === h)?.label ?? h;

export function staleConnections(connections: ConnectionView[], now: Date = new Date()): ConnectionView[] {
  return connections.filter((c) => {
    if (c.status !== 'bound' || !c.lastHeartbeatAt) return false;
    const at = new Date(c.lastHeartbeatAt).getTime();
    return !Number.isNaN(at) && now.getTime() - at > STALE_AFTER_MS;
  });
}

const CODE_MESSAGES: Record<string, string> = {
  BROKER_ACCOUNT_CONFLICT: 'That TradeQut account already syncs a different broker account. Pick another account or create a new one.',
  KEY_LIMIT: 'You have 10 active API keys. Revoke one to create another.',
  CONNECTION_PENDING: 'Connect this broker account first.',
  CONNECTION_IGNORED: 'This broker account is ignored. Connect it first.',
  CONNECTION_DISCONNECTED: 'This broker account is disconnected. Connect it first.',
};

/** Sentence for a failed Connections call: the contract's own codes first, then the API's message. */
export function syncErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const info = readApiError(err, fallback);
  return (info.code && CODE_MESSAGES[info.code]) || info.message;
}

/** `just now`, `2 min ago`, `3 h ago`, `3 d ago`; `never` without a time. */
export function relativeTime(iso: string | null, now: Date = new Date()): string {
  if (!iso) return 'never';
  const at = new Date(iso).getTime();
  if (Number.isNaN(at)) return 'never';
  const secs = Math.max(0, Math.round((now.getTime() - at) / 1000));
  if (secs < 60) return 'just now';
  if (secs < 3600) return `${Math.floor(secs / 60)} min ago`;
  if (secs < 86_400) return `${Math.floor(secs / 3600)} h ago`;
  return `${Math.floor(secs / 86_400)} d ago`;
}
