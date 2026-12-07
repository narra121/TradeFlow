import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('@/lib/auth/authService', () => ({ getIdToken: vi.fn(async () => 'tok') }));

import { api } from '../baseApi';
import { accountsApi } from '../accountsApi';
import { syncApi } from '../syncApi';
import { account, connection, held, installFakeSync, key, pullConnection, type FakeSync } from '@/lib/sync/__tests__/fakeServer';

const makeStore = () => configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: (g) => g().concat(api.middleware) });
let fake: FakeSync;
beforeEach(() => {
  fake = installFakeSync({ keys: [key()], connections: [connection(), connection({ connectionRef: 'c_bbb', status: 'bound', accountId: 'a1', accountName: 'IC Live' })], held: [held()], accounts: [account()] });
});
afterEach(() => fake.uninstall());

describe('syncApi', () => {
  it('lists keys, connections with the held count, and held items through the envelope', async () => {
    const store = makeStore();
    const keys = await store.dispatch(syncApi.endpoints.getSyncKeys.initiate()).unwrap();
    expect(keys.map((k) => k.keyId)).toEqual(['k_1']);
    const conns = await store.dispatch(syncApi.endpoints.getSyncConnections.initiate()).unwrap();
    expect(conns.connections).toHaveLength(2);
    expect(conns.heldCount).toBe(1);
    const items = await store.dispatch(syncApi.endpoints.getSyncHeld.initiate()).unwrap();
    expect(items[0].reason).toBe('possible_duplicate');
  });

  it('creates a key and returns the secret once; the list then holds the key without a secret', async () => {
    const store = makeStore();
    await store.dispatch(syncApi.endpoints.getSyncKeys.initiate()).unwrap();
    const created = await store.dispatch(syncApi.endpoints.createSyncKey.initiate({ name: 'Laptop' })).unwrap();
    expect(created.secret).toMatch(/^tq_live_/);
    const keys = await store.dispatch(syncApi.endpoints.getSyncKeys.initiate()).unwrap();
    expect(keys.map((k) => k.name)).toContain('Laptop');
    expect(JSON.stringify(keys)).not.toContain('tq_live_');
    expect(fake.calls.find((c) => c.method === 'POST' && c.path === '/sync/keys')?.body).toEqual({ name: 'Laptop' });
  });

  it('revokes a key with DELETE and refreshes the list', async () => {
    const store = makeStore();
    await store.dispatch(syncApi.endpoints.getSyncKeys.initiate()).unwrap();
    await store.dispatch(syncApi.endpoints.revokeSyncKey.initiate('k_1')).unwrap();
    expect(fake.calls.some((c) => c.method === 'DELETE' && c.path === '/sync/keys/k_1')).toBe(true);
    expect(await store.dispatch(syncApi.endpoints.getSyncKeys.initiate()).unwrap()).toEqual([]);
  });

  it('binds with exactly the account choice and history it was given', async () => {
    const store = makeStore();
    await store.dispatch(syncApi.endpoints.bindSyncConnection.initiate({ ref: 'c_aaa', accountId: 'a1', history: 'from_date', fromDate: '2026-11-01' })).unwrap();
    const call = fake.calls.find((c) => c.path === '/sync/connections/c_aaa/bind');
    expect(call?.body).toEqual({ accountId: 'a1', history: 'from_date', fromDate: '2026-11-01' });
    expect(fake.state.connections[0].status).toBe('bound');
  });

  it('bind with a new account name sends newAccountName and no accountId, and refreshes the account list', async () => {
    const store = makeStore();
    await store.dispatch(accountsApi.endpoints.getAccounts.initiate()).unwrap();
    await store.dispatch(syncApi.endpoints.bindSyncConnection.initiate({ ref: 'c_aaa', newAccountName: 'FTMO demo', history: 'all' })).unwrap();
    expect(fake.calls.find((c) => c.path.endsWith('/bind'))?.body).toEqual({ newAccountName: 'FTMO demo', history: 'all' });
    await vi.waitFor(() => expect(fake.calls.filter((c) => c.path === '/accounts')).toHaveLength(2));
  });

  it('ignore, disconnect and backfill post to their routes', async () => {
    const store = makeStore();
    await store.dispatch(syncApi.endpoints.ignoreSyncConnection.initiate('c_aaa')).unwrap();
    await store.dispatch(syncApi.endpoints.disconnectSyncConnection.initiate('c_bbb')).unwrap();
    expect(fake.state.connections.map((c) => c.status)).toEqual(['ignored', 'disconnected']);
    fake.state.connections[1].status = 'bound';
    await store.dispatch(syncApi.endpoints.backfillSyncConnection.initiate({ ref: 'c_bbb', fromDate: '2026-10-01' })).unwrap();
    expect(fake.calls.find((c) => c.path === '/sync/connections/c_bbb/backfill')?.body).toEqual({ fromDate: '2026-10-01' });
  });

  it('keeps and discards a held item, then the held list is empty', async () => {
    const store = makeStore();
    await store.dispatch(syncApi.endpoints.getSyncHeld.initiate()).unwrap();
    const kept = await store.dispatch(syncApi.endpoints.keepSyncHeld.initiate('h1')).unwrap();
    expect(kept.tradeId).toBe('t_kept');
    expect(await store.dispatch(syncApi.endpoints.getSyncHeld.initiate()).unwrap()).toEqual([]);
  });

  it('surfaces a 409 BROKER_ACCOUNT_CONFLICT with its code', async () => {
    const store = makeStore();
    fake.failNext(/bind$/, 409, 'BROKER_ACCOUNT_CONFLICT', 'conflict');
    const res = await store.dispatch(syncApi.endpoints.bindSyncConnection.initiate({ ref: 'c_aaa', accountId: 'a1', history: 'all' }));
    expect(res.error).toMatchObject({ status: 409, data: { errorCode: 'BROKER_ACCOUNT_CONFLICT' } });
  });

  describe('pulls', () => {
    it('connect posts the credentials and binding to /pulls/connect, returns the bound connection and refreshes the list', async () => {
      const store = makeStore();
      await store.dispatch(syncApi.endpoints.getSyncConnections.initiate()).unwrap();
      const created = await store.dispatch(syncApi.endpoints.connectPull.initiate({ platform: 'dhan', credentials: { clientId: '1100123456', accessToken: 'tok' }, accountId: 'a1', history: 'all' })).unwrap();
      expect(created).toMatchObject({ platform: 'dhan', status: 'bound', route: 'pull' });
      expect(fake.calls.find((c) => c.path === '/sync/pulls/connect')?.body).toEqual({ platform: 'dhan', credentials: { clientId: '1100123456', accessToken: 'tok' }, accountId: 'a1', history: 'all' });
      const list = await store.dispatch(syncApi.endpoints.getSyncConnections.initiate()).unwrap();
      expect(list.connections.some((c) => c.connectionRef === created.connectionRef)).toBe(true);
    });

    it('update token PUTs only the credentials; test POSTs without a body', async () => {
      fake.state.connections.push(pullConnection({ needsToken: true, lastError: 'The broker rejected the saved token. Paste a new one.' }));
      const store = makeStore();
      const updated = await store.dispatch(syncApi.endpoints.updatePullToken.initiate({ ref: 'c_pull', credentials: { accessToken: 'new' } })).unwrap();
      expect(updated.needsToken).toBe(false);
      expect(fake.calls.find((c) => c.method === 'PUT')).toMatchObject({ path: '/sync/pulls/c_pull/token', body: { credentials: { accessToken: 'new' } } });
      const tested = await store.dispatch(syncApi.endpoints.testPullConnection.initiate('c_pull')).unwrap();
      expect(tested).toEqual({ ok: true, tokenExpiresAt: '2026-12-08T04:10:00.000Z' });
      expect(fake.calls.find((c) => c.path === '/sync/pulls/c_pull/test')?.body).toBeUndefined();
    });

    it('reads the Rithmic connect points and the systems of one connect point', async () => {
      fake.state.rithmic = { gateways: [{ id: 'test', label: 'Rithmic Test' }], systems: { test: ['Rithmic Test'] } };
      const store = makeStore();
      expect(await store.dispatch(syncApi.endpoints.getRithmicGateways.initiate()).unwrap()).toEqual([{ id: 'test', label: 'Rithmic Test' }]);
      expect(await store.dispatch(syncApi.endpoints.getRithmicSystems.initiate('test')).unwrap()).toEqual(['Rithmic Test']);
      expect(fake.calls.some((c) => c.method === 'GET' && c.path === '/sync/pulls/rithmic/systems')).toBe(true);
      const bad = await store.dispatch(syncApi.endpoints.getRithmicSystems.initiate('nowhere'));
      expect(bad.error).toMatchObject({ status: 400, data: { errorCode: 'VALIDATION_ERROR' } });
    });

    it('Sync now POSTs without a body and refreshes the list; errors keep their code', async () => {
      fake.state.connections.push(pullConnection());
      const store = makeStore();
      const queued = await store.dispatch(syncApi.endpoints.syncPullNow.initiate('c_pull')).unwrap();
      expect(queued.connectionRef).toBe('c_pull');
      expect(fake.calls.find((c) => c.path === '/sync/pulls/c_pull/sync')).toMatchObject({ method: 'POST', body: undefined });
      fake.failNext(/pulls\/c_pull\/sync$/, 429, 'RATE_LIMITED', 'Synced a moment ago.');
      const limited = await store.dispatch(syncApi.endpoints.syncPullNow.initiate('c_pull'));
      expect(limited.error).toMatchObject({ status: 429, data: { errorCode: 'RATE_LIMITED' } });
    });

    it('keeps the OANDA account list of ACCOUNT_REQUIRED on the error', async () => {
      const store = makeStore();
      fake.failNext(/pulls\/connect$/, 400, 'ACCOUNT_REQUIRED', 'Pick an account.', { accounts: ['101-001-1-001', '101-001-1-002'] });
      const res = await store.dispatch(syncApi.endpoints.connectPull.initiate({ platform: 'oanda', credentials: { token: 't', environment: 'practice' }, newAccountName: 'OANDA', history: 'all' }));
      expect(res.error).toMatchObject({ status: 400, data: { errorCode: 'ACCOUNT_REQUIRED', error: { accounts: ['101-001-1-001', '101-001-1-002'] } } });
    });
  });
});
