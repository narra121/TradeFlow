import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@/lib/auth/authService', () => ({ getIdToken: vi.fn(async () => 'tok') }));
let autoSync = true;
vi.mock('@/hooks/useEntitlements', () => ({ useEntitlements: () => ({ isLoading: false, can: (f: string) => (f === 'auto_sync' ? autoSync : true), readOnly: false }) }));

import { ApiKeysPanel } from '../connections/ApiKeysPanel';
import { ConnectionsPanel } from '../connections/ConnectionsPanel';
import { NeedsReviewPanel } from '../connections/NeedsReviewPanel';
import { ConnectionsSection } from '../ConnectionsSection';
import { renderWithProviders } from '@/test/test-utils';
import { account, connection, held, installFakeSync, key, type FakeSync } from '@/lib/sync/__tests__/fakeServer';

// Radix's checkbox measures itself with ResizeObserver, which jsdom lacks.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

let fake: FakeSync;
afterEach(() => {
  fake?.uninstall();
  vi.useRealTimers();
});
beforeEach(() => {
  autoSync = true;
});

const posted = (path: RegExp) => fake.calls.filter((c) => c.method !== 'GET' && path.test(c.path));

describe('ApiKeysPanel', () => {
  it('shows an empty state with a Generate button', async () => {
    fake = installFakeSync();
    renderWithProviders(<ApiKeysPanel />);
    expect(await screen.findByText(/no api keys yet/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /generate/i })).toBeInTheDocument();
  });

  it('lists a key by name and last four characters, never a secret', async () => {
    fake = installFakeSync({ keys: [key({ name: 'MT5 laptop', last4: 'k9Qx', lastUsedAt: null })] });
    renderWithProviders(<ApiKeysPanel />);
    expect(await screen.findByText('MT5 laptop')).toBeInTheDocument();
    expect(screen.getByText(/tq_live_….*k9Qx/)).toBeInTheDocument();
    expect(screen.getByText(/never used/i)).toBeInTheDocument();
  });

  it('generates a key, shows the secret once in a dialog, and drops it when closed', async () => {
    fake = installFakeSync();
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    const { store } = renderWithProviders(<ApiKeysPanel />);
    await user.click(await screen.findByRole('button', { name: /generate/i }));
    await user.type(screen.getByLabelText(/name/i), 'MT5 laptop');
    await user.click(screen.getByRole('button', { name: /create key/i }));
    const dialog = await screen.findByRole('dialog', { name: /your new api key/i });
    expect(within(dialog).getByText(/tq_live_SECRET1Zz9Q/)).toBeInTheDocument();
    expect(within(dialog).getByText(/only time/i)).toBeInTheDocument();
    expect(JSON.stringify(store.getState())).not.toContain('SECRET1');
    await user.click(within(dialog).getByRole('button', { name: /copy/i }));
    expect(writeText).toHaveBeenCalledWith('tq_live_SECRET1Zz9Q');
    await user.click(within(dialog).getByRole('button', { name: /done/i }));
    await waitFor(() => expect(screen.queryByText(/tq_live_SECRET1Zz9Q/)).not.toBeInTheDocument());
    expect(await screen.findByText('MT5 laptop')).toBeInTheDocument();
    expect(posted(/\/sync\/keys$/)[0].body).toEqual({ name: 'MT5 laptop' });
  });

  it('shows the 10-key limit sentence inline', async () => {
    fake = installFakeSync();
    const user = userEvent.setup();
    renderWithProviders(<ApiKeysPanel />);
    await user.click(await screen.findByRole('button', { name: /generate/i }));
    await user.type(screen.getByLabelText(/name/i), 'x');
    fake.failNext(/\/sync\/keys$/, 409, 'KEY_LIMIT', 'limit');
    await user.click(screen.getByRole('button', { name: /create key/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/10 active API keys/);
  });

  it('revokes a key only after the confirm', async () => {
    fake = installFakeSync({ keys: [key()] });
    const user = userEvent.setup();
    renderWithProviders(<ApiKeysPanel />);
    await user.click(await screen.findByRole('button', { name: /revoke mt5 laptop/i }));
    expect(posted(/keys/)).toHaveLength(0);
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: /revoke key/i }));
    await waitFor(() => expect(fake.calls.some((c) => c.method === 'DELETE' && c.path === '/sync/keys/k_1')).toBe(true));
    expect(await screen.findByText(/no api keys yet/i)).toBeInTheDocument();
  });

  it('shows an error state with Retry when the list fails', async () => {
    fake = installFakeSync({ keys: [key()] });
    fake.failNext(/\/sync\/keys$/, 500, 'INTERNAL_ERROR', 'Something went wrong on our side.');
    const user = userEvent.setup();
    renderWithProviders(<ApiKeysPanel />);
    expect(await screen.findByText(/couldn.t load your api keys/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByText('MT5 laptop')).toBeInTheDocument();
  });
});

describe('ConnectionsPanel', () => {
  it('shows an empty state that points at the platform picker', async () => {
    fake = installFakeSync();
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/no platforms connected yet/i)).toBeInTheDocument();
  });

  it('opens the platform picker with a guide link per platform', async () => {
    fake = installFakeSync();
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.click(await screen.findByRole('button', { name: /connect a platform/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('link', { name: /metatrader 5/i })).toHaveAttribute('href', '/sync/mt5');
    expect(within(dialog).getAllByRole('link')).toHaveLength(5);
    expect(within(dialog).getByRole('link', { name: /ninjatrader/i })).toHaveAttribute('href', '/sync/ninjatrader');
  });

  it('shows a detected account and binds it to a new account with all history by default', async () => {
    fake = installFakeSync({ connections: [connection()], accounts: [account({ tradeCount: 0 })] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/detected metatrader 5 account 5012345 on ICMarketsSC-Live07/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/import into/i)).toHaveValue('new');
    expect(screen.getByLabelText(/import history from/i)).toHaveValue('all');
    await user.clear(screen.getByLabelText(/new account name/i));
    await user.type(screen.getByLabelText(/new account name/i), 'IC Live');
    await user.click(screen.getByRole('button', { name: /^connect$/i }));
    await waitFor(() => expect(posted(/bind$/)).toHaveLength(1));
    expect(posted(/bind$/)[0].body).toEqual({ newAccountName: 'IC Live', history: 'all' });
    expect(await screen.findByText(/last sync/i)).toBeInTheDocument();
  });

  it('defaults to the last imported trade for an account with trades and asks to confirm the login', async () => {
    fake = installFakeSync({ connections: [connection()], accounts: [account({ id: 'a1', name: 'IC Live', tradeCount: 40 })] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.selectOptions(await screen.findByLabelText(/import into/i), 'a1');
    expect(screen.getByLabelText(/import history from/i)).toHaveValue('from_last_imported');
    const connect = screen.getByRole('button', { name: /^connect$/i });
    expect(connect).toBeDisabled();
    await user.click(screen.getByLabelText(/trades already in this account came from this login/i));
    expect(connect).toBeEnabled();
    await user.click(connect);
    await waitFor(() => expect(posted(/bind$/)).toHaveLength(1));
    expect(posted(/bind$/)[0].body).toEqual({ accountId: 'a1', history: 'from_last_imported' });
  });

  it('NinjaTrader has no history choice: it sends from_last_imported and says how to bring older trades', async () => {
    fake = installFakeSync({ connections: [connection({ platform: 'ninjatrader', brokerServer: 'rithmic', brokerAccount: 'Sim101' })], accounts: [] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/detected ninjatrader account sim101 on rithmic/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/import history from/i)).not.toBeInTheDocument();
    expect(screen.getByText(/NinjaTrader has no trade history API\. For older trades, export the Executions tab and import the file\./)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^connect$/i }));
    await waitFor(() => expect(posted(/bind$/)).toHaveLength(1));
    expect(posted(/bind$/)[0].body).toMatchObject({ history: 'from_last_imported' });
  });

  it('shows a cTrader server as the add-on sent it', async () => {
    fake = installFakeSync({ connections: [connection({ platform: 'ctrader', brokerServer: 'Pepperstone Demo', brokerAccount: '8123456' })] });
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/detected ctrader account 8123456 on Pepperstone Demo/i)).toBeInTheDocument();
  });

  it('a bound NinjaTrader connection offers no backfill', async () => {
    fake = installFakeSync({ connections: [connection({ platform: 'ninjatrader', status: 'bound', accountName: 'Sim' })] });
    renderWithProviders(<ConnectionsPanel />);
    await screen.findByRole('button', { name: /^disconnect$/i });
    expect(screen.queryByRole('button', { name: /request backfill/i })).not.toBeInTheDocument();
  });

  it('sends a date when history is From a date', async () => {
    fake = installFakeSync({ connections: [connection()], accounts: [] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.selectOptions(await screen.findByLabelText(/import history from/i), 'from_date');
    await user.type(screen.getByLabelText(/^from date/i), '2026-11-01');
    await user.click(screen.getByRole('button', { name: /^connect$/i }));
    await waitFor(() => expect(posted(/bind$/)).toHaveLength(1));
    expect(posted(/bind$/)[0].body).toMatchObject({ history: 'from_date', fromDate: '2026-11-01' });
  });

  it('explains a broker account conflict in plain words', async () => {
    fake = installFakeSync({ connections: [connection()], accounts: [account({ tradeCount: 0 })] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.selectOptions(await screen.findByLabelText(/import into/i), 'a1');
    fake.failNext(/bind$/, 409, 'BROKER_ACCOUNT_CONFLICT', 'conflict');
    await user.click(screen.getByRole('button', { name: /^connect$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/already syncs a different broker account/i);
  });

  it('ignores a detected account', async () => {
    fake = installFakeSync({ connections: [connection()] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.click(await screen.findByRole('button', { name: /^ignore$/i }));
    await waitFor(() => expect(posted(/ignore$/)).toHaveLength(1));
    expect(await screen.findByText(/ignored/i)).toBeInTheDocument();
  });

  it('shows a bound connection with its counters, last sync and account', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-06T10:01:00Z') });
    fake = installFakeSync({
      connections: [connection({ status: 'bound', accountId: 'a1', accountName: 'IC Live', lastHeartbeatAt: '2026-12-06T10:00:00Z', counters: { received: 260, created: 248, duplicates: 12, held: 2, rejected: 1 }, lastError: 'Bad symbol' })],
      accounts: [account()],
    });
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/IC Live/)).toBeInTheDocument();
    expect(screen.getByText(/last sync 1 min ago/i)).toBeInTheDocument();
    expect(screen.getByText(/248 imported/)).toBeInTheDocument();
    expect(screen.getByText(/12 duplicates skipped/)).toBeInTheDocument();
    // `held` is a running total of what was sent, not what waits: Needs review shows the live list.
    expect(screen.queryByText(/need review/)).not.toBeInTheDocument();
    expect(screen.getByText(/1 rejected/)).toBeInTheDocument();
    expect(screen.getByText(/bad symbol/i)).toBeInTheDocument();
  });

  it('tells the user a history import is waiting for the add-on', async () => {
    fake = installFakeSync({ connections: [connection({ status: 'bound', accountName: 'IC Live', backfillFrom: '2026-11-01T00:00:00Z' })] });
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/history import is waiting.*from 01 Nov 2026/i)).toBeInTheDocument();
  });

  it('says all history, not 1970, when the whole history was asked for', async () => {
    fake = installFakeSync({ connections: [connection({ status: 'bound', accountName: 'IC Live', backfillFrom: '1970-01-01T00:00:00Z' })] });
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/history import is waiting for the add-on \(all available history\)/i)).toBeInTheDocument();
  });

  it('requests a backfill from a date', async () => {
    fake = installFakeSync({ connections: [connection({ connectionRef: 'c_bbb', status: 'bound', accountName: 'IC Live' })] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.click(await screen.findByRole('button', { name: /request backfill/i }));
    await user.type(screen.getByLabelText(/backfill from/i), '2026-10-01');
    await user.click(screen.getByRole('button', { name: /start backfill/i }));
    await waitFor(() => expect(posted(/backfill$/)).toHaveLength(1));
    expect(posted(/backfill$/)[0].body).toEqual({ fromDate: '2026-10-01' });
  });

  it('disconnects after a confirm that says the trades stay', async () => {
    fake = installFakeSync({ connections: [connection({ status: 'bound', accountName: 'IC Live' })] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.click(await screen.findByRole('button', { name: /^disconnect$/i }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent(/trades stay in IC Live/i);
    expect(posted(/disconnect$/)).toHaveLength(0);
    await user.click(within(dialog).getByRole('button', { name: /^disconnect$/i }));
    await waitFor(() => expect(posted(/disconnect$/)).toHaveLength(1));
  });

  it('offers to connect a disconnected account again and says it starts fresh', async () => {
    fake = installFakeSync({ connections: [connection({ status: 'disconnected', accountName: 'IC Live' })] });
    const user = userEvent.setup();
    renderWithProviders(<ConnectionsPanel />);
    await user.click(await screen.findByRole('button', { name: /connect again/i }));
    expect(screen.getByText(/starts fresh/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/import into/i)).toBeInTheDocument();
  });

  it('shows Sync paused with an upgrade link for a plan_required connection', async () => {
    fake = installFakeSync({ connections: [connection({ status: 'plan_required', accountName: 'IC Live' })] });
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/sync paused/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /see plans/i })).toHaveAttribute('href', '/app/settings/billing');
  });

  it('shows an error state with Retry when the list fails', async () => {
    fake = installFakeSync();
    fake.failNext(/connections$/, 500, 'INTERNAL_ERROR', 'Something went wrong on our side.');
    renderWithProviders(<ConnectionsPanel />);
    expect(await screen.findByText(/couldn.t load your connections/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });
});

describe('NeedsReviewPanel', () => {
  it('says nothing needs review when the list is empty', async () => {
    fake = installFakeSync();
    renderWithProviders(<NeedsReviewPanel />);
    expect(await screen.findByText(/nothing to review/i)).toBeInTheDocument();
  });

  it('lists a possible duplicate with the trade and why it was held', async () => {
    fake = installFakeSync({ held: [held()] });
    renderWithProviders(<NeedsReviewPanel />);
    expect(await screen.findByText('EURUSD')).toBeInTheDocument();
    expect(screen.getByText(/looks like a trade you already have/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /see the trade you have/i })).toHaveAttribute('href', '/app/tradelog?trade=t_9');
    expect(screen.getByText(/IC Live/)).toBeInTheDocument();
  });

  it('words an orphan close and an overlap', async () => {
    fake = installFakeSync({ held: [held({ heldId: 'h2', reason: 'orphan', candidateTradeId: null }), held({ heldId: 'h3', reason: 'overlap', candidateTradeId: null })] });
    renderWithProviders(<NeedsReviewPanel />);
    expect(await screen.findByText(/closed a position we never saw open/i)).toBeInTheDocument();
    expect(screen.getByText(/overlaps trades you already have/i)).toBeInTheDocument();
  });

  it('keeps a held trade', async () => {
    fake = installFakeSync({ held: [held()] });
    const user = userEvent.setup();
    renderWithProviders(<NeedsReviewPanel />);
    await user.click(await screen.findByRole('button', { name: /keep both/i }));
    await waitFor(() => expect(fake.calls.some((c) => c.method === 'POST' && c.path === '/sync/held/h1/keep')).toBe(true));
    expect(await screen.findByText(/nothing to review/i)).toBeInTheDocument();
  });

  it('discards a held trade', async () => {
    fake = installFakeSync({ held: [held()] });
    const user = userEvent.setup();
    renderWithProviders(<NeedsReviewPanel />);
    await user.click(await screen.findByRole('button', { name: /discard/i }));
    await waitFor(() => expect(fake.calls.some((c) => c.path === '/sync/held/h1/discard')).toBe(true));
  });

  it('shows an error state with Retry when the list fails', async () => {
    fake = installFakeSync();
    fake.failNext(/held$/, 500, 'INTERNAL_ERROR', 'x');
    renderWithProviders(<NeedsReviewPanel />);
    expect(await screen.findByText(/couldn.t load the review list/i)).toBeInTheDocument();
  });
});

describe('ConnectionsSection', () => {
  it('stacks connections, needs review and API keys', async () => {
    fake = installFakeSync({ keys: [key()] });
    renderWithProviders(<ConnectionsSection />);
    const headings = await screen.findAllByRole('heading', { level: 2 });
    expect(headings.map((h) => h.textContent)).toEqual(['Connections', 'Needs review', 'API keys']);
  });

  it('shows the upgrade link when the plan has no auto-sync', async () => {
    autoSync = false;
    fake = installFakeSync();
    renderWithProviders(<ConnectionsSection />);
    expect(await screen.findByText(/automatic sync is part of pro/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /see plans/i })).toHaveAttribute('href', '/app/settings/billing');
  });
});
