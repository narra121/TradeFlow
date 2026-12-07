import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('@/lib/auth/authService', () => ({ getIdToken: vi.fn(async () => 'tok') }));

import { api } from '@/store/api/baseApi';
import { connection, installFakeSync, pullConnection, type FakeSync } from '@/lib/sync/__tests__/fakeServer';
import { useStaleSync } from '../useStaleSync';

let fake: FakeSync;
const wrapper = ({ children }: { children: ReactNode }) => {
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: (g) => g().concat(api.middleware) });
  return <Provider store={store}>{children}</Provider>;
};
const old = new Date(Date.now() - 30 * 3600_000).toISOString();

beforeEach(() => {
  fake = installFakeSync({
    connections: [
      connection({ connectionRef: 'c_old', status: 'bound', accountName: 'IC Live', lastHeartbeatAt: old }),
      connection({ connectionRef: 'c_new', status: 'bound', accountName: 'FTMO', lastHeartbeatAt: new Date().toISOString() }),
    ],
  });
});
afterEach(() => fake.uninstall());

describe('useStaleSync', () => {
  it('lists the bound connections with no heartbeat for 24 h', async () => {
    const { result } = renderHook(() => useStaleSync(true), { wrapper });
    await waitFor(() => expect(result.current).toEqual([{ ref: 'c_old', name: 'IC Live', lastHeartbeatAt: old }]));
  });

  it('never lists a pull connection, however old its last poll', async () => {
    fake.state.connections.push(
      pullConnection({ connectionRef: 'c_dhan', lastHeartbeatAt: old }),
      pullConnection({ connectionRef: 'c_ibkr', platform: 'ibkr', lastHeartbeatAt: old }),
      pullConnection({ connectionRef: 'c_tok', needsToken: true, lastHeartbeatAt: old }),
    );
    const { result } = renderHook(() => useStaleSync(true), { wrapper });
    await waitFor(() => expect(result.current).toEqual([{ ref: 'c_old', name: 'IC Live', lastHeartbeatAt: old }]));
    expect(fake.calls.some((c) => c.path === '/sync/connections')).toBe(true);
  });

  it('asks the server nothing when the plan has no sync', async () => {
    const { result } = renderHook(() => useStaleSync(false), { wrapper });
    await new Promise((r) => setTimeout(r, 50));
    expect(result.current).toEqual([]);
    expect(fake.calls).toHaveLength(0);
  });
});
