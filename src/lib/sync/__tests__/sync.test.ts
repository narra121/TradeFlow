import { describe, expect, it } from 'vitest';
import { defaultHistory, STALE_AFTER_MS, staleConnections, syncErrorMessage, PLATFORMS, platformLabel, relativeTime, historyLabel, PULL_PLATFORMS, pullErrorInfo, isPullConnection, PLAN_PAUSED_TEXT, pullIdentity, RITHMIC_SESSION_WARNING } from '../api';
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
  it('leaves out every pull connection, whether or not it needs a token: its schedule is not the add-on heartbeat', () => {
    const lastHeartbeatAt = '2026-11-01T00:00:00Z';
    expect(staleConnections([conn({ route: 'pull', platform: 'dhan', needsToken: true, lastHeartbeatAt })], now)).toEqual([]);
    expect(staleConnections([conn({ route: 'pull', platform: 'dhan', needsToken: false, lastHeartbeatAt }), conn({ route: 'pull', platform: 'ibkr', lastHeartbeatAt }), conn({ route: 'pull', platform: 'oanda', lastHeartbeatAt })], now)).toEqual([]);
    expect(staleConnections([conn({ route: 'pull', platform: 'dhan', lastHeartbeatAt }), conn({ lastHeartbeatAt })], now)).toHaveLength(1);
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

describe('pull connections', () => {
  it('lists Dhan, IBKR, OANDA and Rithmic with a cadence line each (CONTRACT §11.5, §12.7) and no invented steps', () => {
    expect(PULL_PLATFORMS.map((p) => p.id)).toEqual(['dhan', 'ibkr', 'oanda', 'rithmic']);
    expect(PULL_PLATFORMS.find((p) => p.id === 'rithmic')?.cadence).toMatch(/after the 16:00 CT close/);
    expect(PULL_PLATFORMS.find((p) => p.id === 'dhan')?.cadence).toBe('Checked every 15 minutes from 09:15 to 15:30 IST on weekdays, and once after the close at 15:45 IST.');
    expect(PULL_PLATFORMS.find((p) => p.id === 'ibkr')?.cadence).toBe('Checked once a day at 09:30 UTC, after IBKR has built the statement.');
    expect(PULL_PLATFORMS.find((p) => p.id === 'oanda')?.cadence).toBe('Checked every 15 minutes, all week.');
    expect(PULL_PLATFORMS.find((p) => p.id === 'dhan')?.steps.join(' ')).toMatch(/web\.dhan\.co.*My Profile.*DhanHQ Trading APIs/);
    expect(PULL_PLATFORMS.find((p) => p.id === 'ibkr')?.steps.join(' ')).toMatch(/Performance & Reports.*Flex Queries.*Trades.*Execution/);
  });
  it('names the pull platforms and tells pull from add-on by route', () => {
    expect(platformLabel('dhan')).toBe('Dhan');
    expect(platformLabel('ibkr')).toBe('IBKR');
    expect(platformLabel('oanda')).toBe('OANDA');
    expect(isPullConnection(conn({ route: 'pull', platform: 'dhan' }))).toBe(true);
    expect(isPullConnection(conn({}))).toBe(false);
  });
  it('shows who the connection is without the server-set brokerServer for Dhan and IBKR, and the environment for OANDA', () => {
    expect(pullIdentity(conn({ route: 'pull', platform: 'dhan', brokerServer: 'dhan', brokerAccount: '1100123456' }))).toBe('Dhan · client 1100123456');
    expect(pullIdentity(conn({ route: 'pull', platform: 'ibkr', brokerServer: 'ibkr', brokerAccount: 'U1234567' }))).toBe('IBKR · U1234567');
    expect(pullIdentity(conn({ route: 'pull', platform: 'oanda', brokerServer: 'oanda-practice', brokerAccount: '101-001-1-001' }))).toBe('OANDA practice · 101-001-1-001');
    expect(pullIdentity(conn({ route: 'pull', platform: 'oanda', brokerServer: 'oanda-live', brokerAccount: '001-001-1-001' }))).toBe('OANDA live · 001-001-1-001');
    expect(pullIdentity(conn({ route: 'pull', platform: 'rithmic', brokerServer: 'rithmic', brokerName: 'LucidTrading', brokerAccount: 'ACC-1001' }))).toBe('Rithmic LucidTrading · ACC-1001');
    expect(pullIdentity(conn({ route: 'pull', platform: 'rithmic', brokerServer: 'rithmic', brokerAccount: 'ACC-1001' }))).toBe('Rithmic · ACC-1001');
  });
  it('says the Rithmic session warning exactly as CONTRACT §12.8 words it', () => {
    expect(RITHMIC_SESSION_WARNING).toBe(
      'TradeQut logs in to Rithmic with this username. If your broker or prop firm allows only one session, your trading platform can be disconnected while TradeQut syncs. Scheduled syncs run after the 16:00 CT close; use Sync now only when you are not in a trade.',
    );
  });
  it('shows the server message of a refused Rithmic login, and the stock wording for other brokers', () => {
    const refused = { status: 400, data: { success: false, message: 'Rithmic rejected the username or password.', errorCode: 'TOKEN_REJECTED', error: { code: 'TOKEN_REJECTED' } } };
    expect(pullErrorInfo(refused, 'rithmic').message).toBe('Rithmic rejected the username or password.');
    expect(pullErrorInfo(refused, 'dhan').message).toBe('The broker rejected this token. Check it and paste it again.');
  });
  it('names the other platform when a Rithmic account already syncs elsewhere', () => {
    const http = (platform?: string) => ({ status: 409, data: { success: false, message: 'x', errorCode: 'SOURCE_ALREADY_SYNCING', error: { code: 'SOURCE_ALREADY_SYNCING', ...(platform ? { platform } : {}) } } });
    expect(syncErrorMessage(http('quantower'))).toBe('This account already syncs through Quantower. Disconnect that connection first, then connect again.');
    expect(syncErrorMessage(http())).toBe('This account already syncs through another connection. Disconnect that connection first, then connect again.');
  });
  it('reads field errors and the OANDA account list from the error body', () => {
    const err = { status: 400, data: { success: false, message: 'Check the credentials.', errorCode: 'VALIDATION_ERROR', error: { code: 'VALIDATION_ERROR', fields: [{ field: 'credentials.accessToken', message: 'Paste the access token from web.dhan.co.' }] } } };
    expect(pullErrorInfo(err)).toMatchObject({ code: 'VALIDATION_ERROR', fields: { accessToken: 'Paste the access token from web.dhan.co.' } });
    const several = { status: 400, data: { errorCode: 'ACCOUNT_REQUIRED', message: 'Choose one.', error: { code: 'ACCOUNT_REQUIRED', accounts: ['101-001-1-001', '101-001-1-002'] } } };
    expect(pullErrorInfo(several).accounts).toEqual(['101-001-1-001', '101-001-1-002']);
    expect(pullErrorInfo({ status: 500, data: {} }).fields).toEqual({});
  });
  it('words the pull errors', () => {
    const http = (status: number, errorCode: string) => ({ status, data: { success: false, message: 'server text', errorCode, error: { code: errorCode } } });
    expect(syncErrorMessage(http(400, 'TOKEN_REJECTED'))).toBe('The broker rejected this token. Check it and paste it again.');
    expect(syncErrorMessage(http(502, 'BROKER_UNAVAILABLE'))).toBe('The broker did not answer. Try again in a moment.');
    expect(syncErrorMessage(http(402, 'TRIAL_EXPIRED'))).toBe('Your free trial has ended. Upgrade to Pro to connect a broker account.');
  });
  it('the plan-paused sentence is the one the server writes into lastError', () => expect(PLAN_PAUSED_TEXT).toBe('Sync paused: TradeQut Pro needed.'));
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
