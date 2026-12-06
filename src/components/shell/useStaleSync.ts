import { useMemo } from 'react';
import { staleConnections } from '@/lib/sync/api';
import { useGetSyncConnectionsQuery } from '@/store/api/syncApi';

/** Re-read often enough that a 24 h gap shows within minutes of crossing the line. */
const POLL_MS = 5 * 60_000;

export interface StaleSync {
  ref: string;
  name: string;
  lastHeartbeatAt: string;
}

/** Bound connections whose add-on has not checked in for 24 h. Skipped (no request) when the plan has no sync. */
export function useStaleSync(enabled: boolean): StaleSync[] {
  const { data, fulfilledTimeStamp } = useGetSyncConnectionsQuery(undefined, { skip: !enabled, pollingInterval: POLL_MS, skipPollingIfUnfocused: true });
  // The data is identical between polls while the add-on stays silent; the poll's timestamp re-evaluates "now".
  return useMemo(
    () => staleConnections(data?.connections ?? []).map((c) => ({ ref: c.connectionRef, name: c.accountName ?? `${c.brokerServer} ${c.brokerAccount}`, lastHeartbeatAt: c.lastHeartbeatAt as string })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fulfilledTimeStamp is the re-evaluation trigger
    [data, fulfilledTimeStamp],
  );
}
