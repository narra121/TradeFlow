// Mirrors build/CONTRACT.md §2, §5, §6 (JournalAWSSetup src/features/sync).
import type { NormalizedTrade } from '@/types/import';

export type SyncPlatform = 'mt5' | 'mt4' | 'ctrader' | 'quantower' | 'ninjatrader';

/** Brokers TradeQut fetches from with a token the user pastes (CONTRACT §11), or a Rithmic login (§12). */
export type PullPlatform = 'dhan' | 'ibkr' | 'oanda' | 'rithmic';

export interface ApiKeyView {
  keyId: string;
  name: string;
  last4: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export type ConnectionStatus = 'pending' | 'bound' | 'ignored' | 'disconnected' | 'plan_required';

export interface ConnectionCounters {
  received: number;
  created: number;
  duplicates: number;
  held: number;
  rejected: number;
}

export interface ConnectionView {
  connectionRef: string;
  platform: SyncPlatform | PullPlatform;
  brokerServer: string;
  brokerAccount: string;
  brokerName: string | null;
  accountCurrency: string | null;
  status: ConnectionStatus;
  accountId: string | null;
  accountName: string | null;
  firstSeenAt: string;
  lastHeartbeatAt: string | null;
  addonVersion: string | null;
  /** An ISO instant while a history backfill is wanted. */
  backfillFrom: string | null;
  counters: ConnectionCounters;
  lastError: string | null;
  /** Only pull connections (§11): a missing `route` is an add-on connection. */
  route?: 'pull';
  /** The broker refused the saved token; polling is stopped until a new one is pasted. */
  needsToken?: boolean;
  /** Dhan only, else null. */
  tokenExpiresAt?: string | null;
  lastSyncAt?: string | null;
  /** Rithmic only: the connect-point id (§12.3); `brokerName` is the system. */
  gateway?: string;
}

export type SyncHistory = 'all' | 'last_30_days' | 'from_last_imported' | 'from_date';

/** Exactly one of `accountId` / `newAccountName`. */
export type BindRequest = { ref: string; history: SyncHistory; fromDate?: string } & ({ accountId: string; newAccountName?: never } | { newAccountName: string; accountId?: never });

export type HeldReason = 'possible_duplicate' | 'overlap' | 'orphan';

export interface HeldView {
  heldId: string;
  accountId: string;
  accountName: string;
  connectionRef: string | null;
  reason: HeldReason;
  trade: NormalizedTrade;
  candidateTradeId: string | null;
  createdAt: string;
}

export interface ConnectionsResponse {
  connections: ConnectionView[];
  heldCount: number;
}

/** §11.1: one of accountId / newAccountName, history and, for from_date, fromDate, plus the broker credentials. */
export type PullConnectRequest = { platform: PullPlatform; credentials: Record<string, string> } & (
  | { accountId: string; newAccountName?: never; history: SyncHistory; fromDate?: string }
  | { newAccountName: string; accountId?: never; history: SyncHistory; fromDate?: string }
);

/** §12.3: a Rithmic connect point the server has enabled. */
export interface RithmicGateway {
  id: string;
  label: string;
}

export interface CreatedKey {
  key: ApiKeyView;
  /** Shown once; never stored by the app. */
  secret: string;
}
