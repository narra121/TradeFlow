import { describe, expect, it } from 'vitest';
import { defaultHistory, STALE_AFTER_MS, staleConnections, syncErrorMessage, PLATFORMS, platformLabel, relativeTime, historyLabel } from '../api';
import type { ConnectionView } from '../types';

const conn = (over: Partial<ConnectionView>): ConnectionView => ({
  connectionRef: 'c_1', platform: 'mt5', brokerServer: 'IC-Live07', brokerAccount: '5012345', brokerName: null, accountCurrency: 'USD',
  status: 'bound', accountId: 'a1', accountName: 'IC Live', firstSeenAt: '2026-12-01T00:00:00Z', lastHeartbeatAt: '2026-12-06T10:00:00Z',
  addonVersion: '1.0.0', backfillFrom: null, counters: { received: 0, created: 0, duplicates: 0, held: 0, rejected: 0 }, lastError: null, ...over,
});

describe('defaultHistory (CONTRACT §5 UI default)', () => {
  it('is all for a new account', () => expect(defaultHistory(undefined)).toBe('all'));
  it('is all for an existing account with no trades', () => expect(defaultHistory({ tradeCount: 0 })).toBe('all'));
  it('is from_last_imported for an account that has trades', () => expect(defaultHistory({ tradeCount: 12 })).toBe('from_last_imported'));
  it('is all when the account list does not carry a trade count', () => expect(defaultHistory({})).toBe('all'));
});

describe('staleConnections', () => {
  const now = new Date('2026-12-06T12:00:00Z');
  it('lists bound connections with no heartbeat for more than 24 h', () => {
    const old = conn({ connectionRef: 'c_old', lastHeartbeatAt: new Date(now.getTime() - STALE_AFTER_MS - 1000).toISOString() });
    const fresh = conn({ connectionRef: 'c_new', lastHeartbeatAt: new Date(now.getTime() - STALE_AFTER_MS + 60_000).toISOString() });
    expect(staleConnections([old, fresh], now).map((c) => c.connectionRef)).toEqual(['c_old']);
  });
  it('ignores pending, ignored and disconnected connections', () => {
    const lastHeartbeatAt = '2026-11-01T00:00:00Z';
    expect(staleConnections([conn({ status: 'pending', lastHeartbeatAt }), conn({ status: 'ignored', lastHeartbeatAt }), conn({ status: 'disconnected', lastHeartbeatAt })], now)).toEqual([]);
  });
  it('ignores a bound connection that never sent a heartbeat time', () => {
    expect(staleConnections([conn({ lastHeartbeatAt: null })], now)).toEqual([]);
  });
});

describe('syncErrorMessage', () => {
  const http = (status: number, errorCode: string, message = 'server text') => ({ status, data: { success: false, message, errorCode, error: { code: errorCode } } });
  it('words a conflicting broker account', () => {
    expect(syncErrorMessage(http(409, 'BROKER_ACCOUNT_CONFLICT'))).toMatch(/already syncs a different broker account/i);
  });
  it('words the 10-key limit', () => {
    expect(syncErrorMessage(http(409, 'KEY_LIMIT'))).toMatch(/10 active API keys/);
  });
  it('words a connection that is not bound for a backfill', () => {
    expect(syncErrorMessage(http(409, 'CONNECTION_PENDING'))).toMatch(/connect/i);
  });
  it('falls back to the API message for other errors', () => {
    expect(syncErrorMessage(http(400, 'VALIDATION_ERROR', 'Name is required.'))).toBe('Name is required.');
  });
});

describe('labels and time', () => {
  it('lists the five platforms with a guide path each', () => {
    expect(PLATFORMS.map((p) => p.id)).toEqual(['mt5', 'mt4', 'ctrader', 'quantower', 'ninjatrader']);
    expect(PLATFORMS.find((p) => p.id === 'mt5')?.guide).toBe('/sync/mt5');
  });
  it('names a platform', () => {
    expect(platformLabel('ninjatrader')).toBe('NinjaTrader');
    expect(platformLabel('mt5')).toBe('MetaTrader 5');
  });
  it('reads a heartbeat age', () => {
    const now = new Date('2026-12-06T12:00:00Z');
    expect(relativeTime('2026-12-06T11:59:30Z', now)).toBe('just now');
    expect(relativeTime('2026-12-06T11:58:00Z', now)).toBe('2 min ago');
    expect(relativeTime('2026-12-06T09:00:00Z', now)).toBe('3 h ago');
    expect(relativeTime('2026-12-03T12:00:00Z', now)).toBe('3 d ago');
    expect(relativeTime(null, now)).toBe('never');
  });
  it('words a history choice', () => {
    expect(historyLabel('all')).toBe('All available');
    expect(historyLabel('from_last_imported')).toBe('From the last imported trade');
  });
});
