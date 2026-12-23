import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { SectionHeading } from '@/components/settings/primitives';
import { readApiError } from '@/lib/apiError';
import { formatCount, formatDateShort, formatDateTime } from '@/lib/format';
import { isPullConnection, PLAN_PAUSED_TEXT, platformLabel, PULL_PLATFORMS, pullIdentity, relativeTime, RITHMIC_SESSION_WARNING, SYNC_NOW_QUEUED, syncErrorMessage } from '@/lib/sync/api';
import type { ConnectionView, PullPlatform } from '@/lib/sync/types';
import { cn } from '@/lib/utils';
import type { TradingAccount } from '@/types/trade';
import { useGetAccountsQuery } from '@/store/api/accountsApi';
import { useBackfillSyncConnectionMutation, useDisconnectSyncConnectionMutation, useGetSyncConnectionsQuery, useSyncPullNowMutation, useTestPullConnectionMutation } from '@/store/api/syncApi';
import { BindForm } from './BindForm';
import { ConfirmDialog } from './ConfirmDialog';
import { PlatformPickerDialog } from './PlatformPickerDialog';
import { PullConnectDialog } from './PullConnectDialog';
import { PullTokenForm } from './PullTokenForm';
import { RithmicBranding } from './RithmicBranding';

/** A new add-on shows up as a pending card without a page reload. */
const POLL_MS = 15_000;

const plural = (n: number, one: string, many = `${one}s`) => `${formatCount(n)} ${n === 1 ? one : many}`;

function identity(c: ConnectionView): string {
  if (isPullConnection(c)) return pullIdentity(c);
  return `${platformLabel(c.platform)} · ${c.brokerServer} · ${c.brokerAccount}`;
}

function BoundCard({ c }: { c: ConnectionView }) {
  const [disconnect, disconnectState] = useDisconnectSyncConnectionMutation();
  const [backfill, backfillState] = useBackfillSyncConnectionMutation();
  const [confirming, setConfirming] = useState(false);
  const [asking, setAsking] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [failure, setFailure] = useState<string | null>(null);
  const [test, testState] = useTestPullConnectionMutation();
  const [syncNow, syncNowState] = useSyncPullNowMutation();
  const [notice, setNotice] = useState<string | null>(null);
  const [pasting, setPasting] = useState(false);
  const pull = isPullConnection(c);
  const { counters } = c;
  const paused = pull && c.lastError === PLAN_PAUSED_TEXT;
  const lastSync = pull ? c.lastSyncAt ?? null : c.lastHeartbeatAt;
  const stats = [
    lastSync || !pull ? `Last sync ${relativeTime(lastSync)}` : 'First sync within 15 minutes',
    `${formatCount(counters.created)} imported`,
    `${plural(counters.duplicates, 'duplicate')} skipped`,
    ...(counters.rejected > 0 ? [`${formatCount(counters.rejected)} rejected`] : []),
  ].join(' · ');

  return (
    <>
      <p className="flex items-center gap-2 text-13 font-medium">
        <span className={cn('h-2 w-2 shrink-0 rounded-full', c.needsToken ? 'bg-loss' : 'bg-profit')} aria-hidden="true" />
        <span className="min-w-0 truncate">{identity(c)} → “{c.accountName}”</span>
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{stats}</p>
      {pull && <p className="mt-1 text-xs text-muted-foreground">{PULL_PLATFORMS.find((p) => p.id === c.platform)?.cadence}</p>}
      {pull && c.platform === 'dhan' && c.tokenExpiresAt && !c.needsToken && <p className="mt-1 text-xs text-muted-foreground">Token valid until {formatDateTime(c.tokenExpiresAt)}. TradeQut renews it before then.</p>}
      {paused ? (
        <p className="mt-1 text-xs text-muted-foreground">
          {PLAN_PAUSED_TEXT}{' '}
          <Link to="/app/settings/billing" className="font-medium text-primary hover:underline">See plans</Link>
        </p>
      ) : (
        c.lastError && <p className="mt-1 text-xs text-loss">Last error: {c.lastError}</p>
      )}
      {notice && <p role="status" className="mt-1 text-xs text-muted-foreground">{notice}</p>}
      {c.platform === 'rithmic' && <p className="mt-1 text-xs text-muted-foreground">{RITHMIC_SESSION_WARNING}</p>}
      {c.platform === 'rithmic' && !pasting && <RithmicBranding className="mt-3" />}
      {pasting && <PullTokenForm connection={c} onDone={() => setPasting(false)} onCancel={() => setPasting(false)} />}
      {c.backfillFrom && <p className="mt-1 text-xs text-muted-foreground">A history import is waiting for the add-on ({new Date(c.backfillFrom).getUTCFullYear() <= 1970 ? 'all available history' : `from ${formatDateShort(c.backfillFrom, true)}`}).</p>}
      {asking && (
        <form
          className="mt-3 flex flex-wrap items-end gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            setFailure(null);
            try {
              await backfill({ ref: c.connectionRef, fromDate }).unwrap();
              setAsking(false);
              setFromDate('');
            } catch (err) {
              setFailure(syncErrorMessage(err));
            }
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={`bf-${c.connectionRef}`} className="text-xs font-medium text-foreground-soft">Backfill from</Label>
            <Input id={`bf-${c.connectionRef}`} type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="h-8 w-40" />
          </div>
          <Button type="submit" size="sm" disabled={!fromDate || backfillState.isLoading}>Start backfill</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setAsking(false)}>Cancel</Button>
        </form>
      )}
      {failure && <p role="alert" className="mt-2 text-xs text-error">{failure}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {c.needsToken && !pasting && <Button type="button" size="sm" onClick={() => { setFailure(null); setNotice(null); setPasting(true); }}>{c.platform === 'rithmic' ? 'Enter the password again' : 'Paste a new token'}</Button>}
        {pull && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={testState.isLoading}
            onClick={() => {
              setNotice(null);
              setFailure(null);
              test(c.connectionRef).unwrap().then(
                (r) => setNotice(c.platform === 'rithmic' ? 'The login works.' : r.tokenExpiresAt ? `The token works. Valid until ${formatDateTime(r.tokenExpiresAt)}.` : 'The token works.'),
                (err) => setFailure(syncErrorMessage(err)),
              );
            }}
          >
            Test connection
          </Button>
        )}
        {pull && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={syncNowState.isLoading}
            onClick={() => {
              setNotice(null);
              setFailure(null);
              syncNow(c.connectionRef).unwrap().then(
                () => setNotice(SYNC_NOW_QUEUED),
                (err) => setFailure(readApiError(err).code === 'TRIAL_EXPIRED' ? 'Your free trial has ended. Upgrade to Pro to sync.' : syncErrorMessage(err)),
              );
            }}
          >
            Sync now
          </Button>
        )}
        {!asking && c.platform !== 'ninjatrader' && <Button type="button" size="sm" variant="outline" onClick={() => setAsking(true)}>Request backfill</Button>}
        <Button type="button" size="sm" variant="outline" onClick={() => setConfirming(true)}>Disconnect</Button>
      </div>
      <ConfirmDialog
        open={confirming}
        title="Disconnect this account?"
        description={`Syncing stops. The trades stay in ${c.accountName}. Connecting again starts fresh.`}
        confirmLabel="Disconnect"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          disconnect(c.connectionRef).unwrap().catch((err) => setFailure(syncErrorMessage(err)));
        }}
      />
      {disconnectState.isLoading && <span className="sr-only" role="status">Disconnecting</span>}
    </>
  );
}

function ConnectionCard({ c, accounts }: { c: ConnectionView; accounts: TradingAccount[] }) {
  const [reconnect, setReconnect] = useState(false);
  const pull = isPullConnection(c);

  let body: React.ReactNode;
  if (c.status === 'bound') body = <BoundCard c={c} />;
  else if (c.status === 'pending') {
    body = (
      <>
        <p className="flex items-center gap-2 text-13 font-medium">
          <span className="h-2 w-2 shrink-0 rounded-full border border-muted-foreground" aria-hidden="true" />
          <span>
            Detected {platformLabel(c.platform)} account {c.brokerAccount} on {c.brokerServer}
          </span>
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">Seen {relativeTime(c.lastHeartbeatAt)}. Choose where its trades go.</p>
        <BindForm connection={c} accounts={accounts} canIgnore />
      </>
    );
  } else if (c.status === 'plan_required') {
    body = (
      <>
        <p className="text-13 font-medium">{identity(c)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {PLAN_PAUSED_TEXT}{' '}
          <Link to="/app/settings/billing" className="font-medium text-primary hover:underline">See plans</Link>
        </p>
      </>
    );
  } else {
    const ignored = c.status === 'ignored';
    body = (
      <>
        <p className="text-13 font-medium">{identity(c)}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{ignored ? 'Ignored' : `Disconnected. Trades already imported stay in ${c.accountName ?? 'their account'}.`}</p>
        {pull ? (
          <>
            <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => setReconnect(true)}>
              {ignored ? 'Connect' : 'Connect again'}
            </Button>
            <PullConnectDialog open={reconnect} onOpenChange={setReconnect} accounts={accounts} initialPlatform={c.platform as PullPlatform} />
          </>
        ) : reconnect ? (
          <BindForm connection={c} accounts={accounts} again={!ignored} />
        ) : (
          <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => setReconnect(true)}>
            {ignored ? 'Connect' : 'Connect again'}
          </Button>
        )}
      </>
    );
  }

  return <li className={cn('px-3 py-3', c.status === 'pending' && 'bg-muted/40')}>{body}</li>;
}

/** Detected broker accounts: connect, ignore, disconnect and request a backfill. */
export function ConnectionsPanel() {
  const { data, isLoading, isError, error, refetch } = useGetSyncConnectionsQuery(undefined, { pollingInterval: POLL_MS, skipPollingIfUnfocused: true, refetchOnMountOrArgChange: true });
  const { data: accountData } = useGetAccountsQuery();
  const [picking, setPicking] = useState(false);
  const [pulling, setPulling] = useState(false);
  const accounts = accountData?.accounts ?? [];
  const connections = data?.connections ?? [];

  return (
    <section aria-labelledby="conn-h">
      <div className="flex items-start justify-between gap-3">
        <SectionHeading id="conn-h" title="Connections" hint="Platform add-ons send your closed trades here, so you do not import files." />
        <div className="flex shrink-0 gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => setPulling(true)}>
            Connect a broker account
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setPicking(true)}>
            Connect a platform
          </Button>
        </div>
      </div>
      {isLoading ? (
        <Skeleton className="h-20" />
      ) : isError ? (
        <ErrorState title="Couldn’t load your connections" error={error} onRetry={() => void refetch()} />
      ) : connections.length > 0 ? (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {connections.map((c) => (
            <ConnectionCard key={c.connectionRef} c={c} accounts={accounts} />
          ))}
        </ul>
      ) : (
        <EmptyState title="No platforms connected yet" description="Install the add-on for your platform and paste an API key, or connect Dhan, IBKR or OANDA with a token. A detected broker account appears here within a minute, ready to connect." />
      )}
      <PlatformPickerDialog open={picking} onOpenChange={setPicking} />
      {pulling && <PullConnectDialog open onOpenChange={setPulling} accounts={accounts} />}
    </section>
  );
}
