// Mirrors build/CONTRACT.md §2, §5, §6 (JournalAWSSetup src/features/sync).
import type { NormalizedTrade } from '@/types/import';

export type SyncPlatform = 'mt5' | 'mt4' | 'ctrader' | 'quantower' | 'ninjatrader';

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
  platform: SyncPlatform;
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

export interface CreatedKey {
  key: ApiKeyView;
  /** Shown once; never stored by the app. */
  secret: string;
}
