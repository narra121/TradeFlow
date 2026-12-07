import { readApiError } from '@/lib/apiError';
import type { ConnectionView, PullPlatform, SyncHistory, SyncPlatform } from './types';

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

export interface PullPlatformInfo {
  id: PullPlatform;
  label: string;
  /** Where the user gets the credentials: only what CONTRACT §11.1 states. */
  steps: string[];
  /** CONTRACT §11.5, as a sentence. */
  cadence: string;
}

export const PULL_PLATFORMS: PullPlatformInfo[] = [
  {
    id: 'dhan',
    label: 'Dhan',
    steps: ['Log in at web.dhan.co and open My Profile → DhanHQ Trading APIs.', 'Copy your Dhan client ID and the access token from there.'],
    cadence: 'Checked every 15 minutes from 09:15 to 15:30 IST on weekdays, and once after the close at 15:45 IST.',
  },
  {
    id: 'ibkr',
    label: 'IBKR',
    steps: [
      'In Client Portal open Performance & Reports → Flex Queries and make a Flex Query with the Trades section at Execution level of detail.',
      'Copy the numeric ID of that query and your Flex Web Service token.',
      'Enter your IBKR account ID, for example U1234567.',
    ],
    cadence: 'Checked once a day at 09:30 UTC, after IBKR has built the statement.',
  },
  {
    id: 'oanda',
    label: 'OANDA',
    steps: ['Paste your OANDA API token and choose practice or live.', 'If the token covers several accounts, you choose the account after you press Connect.'],
    cadence: 'Checked every 15 minutes, all week.',
  },
];

export const platformLabel = (id: SyncPlatform | PullPlatform): string => PLATFORMS.find((p) => p.id === id)?.label ?? PULL_PLATFORMS.find((p) => p.id === id)?.label ?? id;

export const isPullConnection = (c: Pick<ConnectionView, 'route'>): boolean => c.route === 'pull';

/** `Dhan · client 1100123456`, `IBKR · U1234567`, `OANDA practice · 101-001-…`: brokerServer is set by the server and says nothing for Dhan and IBKR. */
export function pullIdentity(c: Pick<ConnectionView, 'platform' | 'brokerServer' | 'brokerAccount'>): string {
  if (c.platform === 'dhan') return `Dhan · client ${c.brokerAccount}`;
  if (c.platform === 'oanda') return `OANDA ${c.brokerServer.replace('oanda-', '')} · ${c.brokerAccount}`;
  return `${platformLabel(c.platform)} · ${c.brokerAccount}`;
}

/** The sentence the server writes into a pull connection's lastError (CONTRACT §11.5) when the plan has no sync. */
export const PLAN_PAUSED_TEXT = 'Sync paused: TradeQut Pro needed.';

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

/** Add-on connections only: a pull connection polls on its own schedule (Dhan skips weekends, IBKR runs daily), so its card shows needsToken, lastError and lastSyncAt instead (CONTRACT §11). */
export function staleConnections(connections: ConnectionView[], now: Date = new Date()): ConnectionView[] {
  return connections.filter((c) => {
    if (c.status !== 'bound' || isPullConnection(c) || !c.lastHeartbeatAt) return false;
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
  TOKEN_REJECTED: 'The broker rejected this token. Check it and paste it again.',
  BROKER_UNAVAILABLE: 'The broker did not answer. Try again in a moment.',
  TRIAL_EXPIRED: 'Your free trial has ended. Upgrade to Pro to connect a broker account.',
};

export interface PullErrorInfo {
  code?: string;
  message: string;
  /** Field errors keyed by the credential name (`credentials.accessToken` → `accessToken`). */
  fields: Record<string, string>;
  /** OANDA ACCOUNT_REQUIRED: the accounts the token covers. */
  accounts?: string[];
}

/** Reads the §11.1 error body: field errors and the OANDA account list sit in `error`. */
export function pullErrorInfo(err: unknown): PullErrorInfo {
  const info = readApiError(err);
  const data = ((err as { data?: { error?: unknown } } | undefined)?.data?.error ?? {}) as { fields?: { field?: string; message?: string }[]; accounts?: unknown };
  const fields: Record<string, string> = {};
  for (const f of data.fields ?? []) if (f.field && f.message) fields[f.field.replace(/^credentials\./, '')] = f.message;
  const accounts = Array.isArray(data.accounts) ? data.accounts.filter((a): a is string => typeof a === 'string') : undefined;
  return { code: info.code, message: syncErrorMessage(err), fields, ...(accounts ? { accounts } : {}) };
}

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
