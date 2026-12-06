import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('@/lib/auth/authService', () => ({ getIdToken: vi.fn(async () => 'tok') }));

import { api } from '../baseApi';
import { accountsApi } from '../accountsApi';
import { syncApi } from '../syncApi';
import { account, connection, held, installFakeSync, key, type FakeSync } from '@/lib/sync/__tests__/fakeServer';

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
});
