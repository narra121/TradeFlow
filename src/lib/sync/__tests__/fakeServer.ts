// In-memory stand-in for CONTRACT §2, §5, §6, §11 and §12 behind `fetch`, for tests. Responses use the real envelope and error body.
import { vi } from 'vitest';
import type { ApiKeyView, ConnectionView, HeldView, RithmicGateway } from '../types';

export interface FakeAccount {
  id: string;
  name: string;
  broker: string;
  type: string;
  status: string;
  balance: number;
  initialBalance: number;
  currency: string;
  createdAt: string;
  tradeCount?: number;
}

export interface FakeSyncState {
  keys: ApiKeyView[];
  connections: ConnectionView[];
  held: HeldView[];
  accounts: FakeAccount[];
  /** §12.3: no gateways = Rithmic hidden. `systems` is keyed by gateway id. */
  rithmic: { gateways: RithmicGateway[]; systems: Record<string, string[]> };
}

export interface FakeCall {
  method: string;
  path: string;
  body: Record<string, unknown> | undefined;
}

class FakeRequest {
  url: string;
  method: string;
  headers: Headers;
  private payload: unknown;
  constructor(input: string, init: { method?: string; headers?: HeadersInit; body?: unknown } = {}) {
    this.url = String(input);
    this.method = init.method ?? 'GET';
    this.headers = new Headers(init.headers);
    this.payload = init.body;
  }
  clone() {
    return this;
  }
  async text() {
    return typeof this.payload === 'string' ? this.payload : '';
  }
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const ok = (data: unknown, status = 200) => json(status, { success: true, message: 'Success', data });
export const apiError = (status: number, errorCode: string, message: string, extra: Record<string, unknown> = {}) =>
  json(status, { success: false, message, errorCode, errorMessage: message, error: { code: errorCode, ...extra } });

export const account = (over: Partial<FakeAccount> = {}): FakeAccount => ({
  id: 'a1', name: 'IC Live', broker: 'IC Markets', type: 'personal', status: 'active', balance: 0, initialBalance: 0, currency: 'USD', createdAt: '2026-12-01T00:00:00Z', tradeCount: 0, ...over,
});

export const connection = (over: Partial<ConnectionView> = {}): ConnectionView => ({
  connectionRef: 'c_aaa', platform: 'mt5', brokerServer: 'ICMarketsSC-Live07', brokerAccount: '5012345', brokerName: null, accountCurrency: 'USD',
  status: 'pending', accountId: null, accountName: null, firstSeenAt: '2026-12-06T10:00:00Z', lastHeartbeatAt: '2026-12-06T10:00:00Z', addonVersion: '1.0.0',
  backfillFrom: null, counters: { received: 0, created: 0, duplicates: 0, held: 0, rejected: 0 }, lastError: null, ...over,
});

export const pullConnection = (over: Partial<ConnectionView> = {}): ConnectionView =>
  connection({
    connectionRef: 'c_pull', platform: 'dhan', brokerServer: 'dhan', brokerAccount: '1100123456', brokerName: 'Dhan', accountCurrency: 'INR', status: 'bound', accountId: 'a1', accountName: 'IC Live',
    addonVersion: 'pull', route: 'pull', needsToken: false, tokenExpiresAt: '2026-12-08T04:10:00.000Z', lastSyncAt: '2026-12-06T10:00:00Z', ...over,
  });

export const key = (over: Partial<ApiKeyView> = {}): ApiKeyView => ({ keyId: 'k_1', name: 'MT5 laptop', last4: 'k9Qx', createdAt: '2026-12-01T00:00:00Z', lastUsedAt: null, ...over });

export const held = (over: Partial<HeldView> = {}): HeldView => ({
  heldId: 'h1', accountId: 'a1', accountName: 'IC Live', connectionRef: 'c_aaa', reason: 'possible_duplicate', candidateTradeId: 't_9', createdAt: '2026-12-06T10:00:00Z',
  trade: {
    symbol: 'EURUSD', side: 'BUY', quantity: 0.1, entryPrice: 1.0812, exitPrice: 1.085, openDate: '2026-12-01T09:00:00Z', closeDate: '2026-12-01T11:30:00Z', outcome: 'TP', pnl: 37.3, stopLoss: null,
    takeProfit: null, tags: [], assetClass: 'forex', fees: 0.7, grossPnl: 38, externalId: 'mt5:123456', importSource: 'mt5',
  },
  ...over,
});

export interface FakeSync {
  state: FakeSyncState;
  calls: FakeCall[];
  /** The next call whose path matches answers with this error instead. */
  failNext: (path: RegExp, status: number, errorCode: string, message: string, extra?: Record<string, unknown>) => void;
  uninstall: () => void;
}

export function installFakeSync(initial: Partial<FakeSyncState> = {}): FakeSync {
  const state: FakeSyncState = { keys: [], connections: [], held: [], accounts: [], rithmic: { gateways: [], systems: {} }, ...initial };
  const calls: FakeCall[] = [];
  const failures: { path: RegExp; status: number; code: string; message: string; extra?: Record<string, unknown> }[] = [];
  let seq = 0;

  const route = (method: string, path: string, body: Record<string, unknown> | undefined, query: URLSearchParams): Response => {
    const fail = failures.findIndex((f) => f.path.test(path));
    if (fail >= 0) {
      const [f] = failures.splice(fail, 1);
      return apiError(f.status, f.code, f.message, f.extra);
    }
    let m: RegExpExecArray | null;
    if (method === 'GET' && path === '/accounts') return ok({ accounts: state.accounts });
    if (method === 'GET' && path === '/sync/keys') return ok({ keys: state.keys });
    if (method === 'POST' && path === '/sync/keys') {
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      if (!name || name.length > 60) return apiError(400, 'VALIDATION_ERROR', 'Name must be 1 to 60 characters.');
      if (state.keys.length >= 10) return apiError(409, 'KEY_LIMIT', 'You have 10 active API keys.');
      seq += 1;
      const created = key({ keyId: `k_new${seq}`, name, last4: 'Zz9Q', createdAt: '2026-12-06T12:00:00Z' });
      state.keys.push(created);
      return ok({ key: created, secret: `tq_live_SECRET${seq}Zz9Q` }, 201);
    }
    if (method === 'DELETE' && (m = /^\/sync\/keys\/([^/]+)$/.exec(path))) {
      if (!state.keys.some((k) => k.keyId === m![1])) return apiError(404, 'NOT_FOUND', 'Key not found.');
      state.keys = state.keys.filter((k) => k.keyId !== m![1]);
      return ok({ revoked: true });
    }
    if (method === 'GET' && path === '/sync/connections') return ok({ connections: state.connections, heldCount: state.held.length });
    if (method === 'POST' && (m = /^\/sync\/connections\/([^/]+)\/(bind|ignore|disconnect|backfill)$/.exec(path))) {
      const c = state.connections.find((x) => x.connectionRef === m![1]);
      if (!c) return apiError(404, 'NOT_FOUND', 'Connection not found.');
      if (m[2] === 'bind') {
        const target = typeof body?.accountId === 'string' ? state.accounts.find((a) => a.id === body.accountId) : undefined;
        c.status = 'bound';
        c.accountId = target?.id ?? 'a_new';
        c.accountName = target?.name ?? String(body?.newAccountName ?? '');
      } else if (m[2] === 'ignore') c.status = 'ignored';
      else if (m[2] === 'disconnect') c.status = 'disconnected';
      else {
        if (c.status !== 'bound') return apiError(409, 'CONNECTION_PENDING', 'Not bound.');
        c.backfillFrom = `${String(body?.fromDate)}T00:00:00Z`;
      }
      return ok({ connection: c });
    }
    if (method === 'GET' && path === '/sync/pulls/rithmic/gateways') return ok({ gateways: state.rithmic.gateways });
    if (method === 'GET' && path === '/sync/pulls/rithmic/systems') {
      const systems = state.rithmic.systems[query.get('gateway') ?? ''];
      return systems ? ok({ systems }) : apiError(400, 'VALIDATION_ERROR', 'Unknown connect point.');
    }
    if (method === 'POST' && path === '/sync/pulls/connect') {
      const platform = String(body?.platform) as 'dhan' | 'ibkr' | 'oanda' | 'rithmic';
      const creds = (body?.credentials ?? {}) as Record<string, string>;
      const target = typeof body?.accountId === 'string' ? state.accounts.find((a) => a.id === body.accountId) : undefined;
      seq += 1;
      const identity = {
        dhan: ['dhan', creds.clientId],
        ibkr: ['ibkr', creds.brokerAccountId],
        oanda: [`oanda-${creds.environment}`, creds.brokerAccountId ?? '101-001-1234567-001'],
        rithmic: ['rithmic', creds.brokerAccountId ?? 'ACC-1001'],
      }[platform];
      const other = state.connections.find((x) => x.status === 'bound' && x.brokerServer.toLowerCase() === identity[0] && x.brokerAccount === identity[1]);
      if (platform === 'rithmic' && other) return apiError(409, 'SOURCE_ALREADY_SYNCING', 'Another connection already syncs this account.', { platform: other.platform });
      const created = pullConnection({
        connectionRef: `c_pull${seq}`, platform, brokerServer: identity[0], brokerAccount: identity[1], accountId: target?.id ?? 'a_new', accountName: target?.name ?? String(body?.newAccountName ?? ''),
        ...(platform === 'rithmic' ? { brokerName: creds.systemName, gateway: creds.gateway } : {}), tokenExpiresAt: platform === 'dhan' ? '2026-12-08T04:10:00.000Z' : null, lastSyncAt: null, lastHeartbeatAt: '2026-12-07T05:30:00Z',
      });
      state.connections.push(created);
      return ok({ connection: created }, 201);
    }
    if (method === 'PUT' && (m = /^\/sync\/pulls\/([^/]+)\/token$/.exec(path))) {
      const c = state.connections.find((x) => x.connectionRef === m![1] && x.route === 'pull');
      if (!c) return apiError(404, 'NOT_FOUND', 'Connection not found.');
      c.needsToken = false;
      c.lastError = null;
      return ok({ connection: c });
    }
    if (method === 'POST' && (m = /^\/sync\/pulls\/([^/]+)\/test$/.exec(path))) {
      const c = state.connections.find((x) => x.connectionRef === m![1] && x.route === 'pull');
      if (!c) return apiError(404, 'NOT_FOUND', 'Connection not found.');
      return ok({ ok: true, tokenExpiresAt: c.tokenExpiresAt ?? null });
    }
    if (method === 'POST' && (m = /^\/sync\/pulls\/([^/]+)\/sync$/.exec(path))) {
      const c = state.connections.find((x) => x.connectionRef === m![1] && x.route === 'pull');
      if (!c) return apiError(404, 'NOT_FOUND', 'Connection not found.');
      if (c.status !== 'bound') return apiError(409, 'CONNECTION_DISCONNECTED', 'Disconnected.');
      if (c.needsToken) return apiError(400, 'VALIDATION_ERROR', 'Enter the password again first.');
      return ok({ connection: c });
    }
    if (method === 'GET' && path === '/sync/held') return ok({ items: state.held });
    if (method === 'POST' && (m = /^\/sync\/held\/([^/]+)\/(keep|discard)$/.exec(path))) {
      if (!state.held.some((h) => h.heldId === m![1])) return apiError(404, 'NOT_FOUND', 'Item not found.');
      state.held = state.held.filter((h) => h.heldId !== m![1]);
      return m[2] === 'keep' ? ok({ tradeId: 't_kept' }) : ok({ discarded: true });
    }
    return apiError(404, 'NOT_FOUND', `${method} ${path} is not in the fake`);
  };

  vi.stubGlobal('Request', FakeRequest);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: FakeRequest) => {
      const text = input.method === 'GET' ? '' : await input.clone().text();
      const url = new URL(input.url, 'http://api.test');
      const body = text ? (JSON.parse(text) as Record<string, unknown>) : undefined;
      calls.push({ method: input.method, path: url.pathname, body });
      return route(input.method, url.pathname, body, url.searchParams);
    }),
  );

  return {
    state,
    calls,
    failNext: (path, status, code, message, extra) => failures.push({ path, status, code, message, extra }),
    uninstall: () => {
      vi.unstubAllGlobals();
    },
  };
}
