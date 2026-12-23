import type { ApiKeyView, BindRequest, ConnectionsResponse, ConnectionView, CreatedKey, HeldView, PullConnectRequest, RithmicGateway } from '@/lib/sync/types';
import { api } from './baseApi';

const apiWithTags = api.enhanceEndpoints({ addTagTypes: ['SyncKeys', 'SyncConnections', 'SyncHeld'] });

/** Every connection action returns the changed connection; the list and its held count are read again. */
const connectionAction = { invalidatesTags: ['SyncConnections' as const] };

export const syncApi = apiWithTags.injectEndpoints({
  overrideExisting: 'throw',
  endpoints: (builder) => ({
    getSyncKeys: builder.query<ApiKeyView[], void>({
      query: () => '/sync/keys',
      transformResponse: (r: { keys: ApiKeyView[] }) => r.keys,
      providesTags: ['SyncKeys'],
    }),
    createSyncKey: builder.mutation<CreatedKey, { name: string }>({
      query: (body) => ({ url: '/sync/keys', method: 'POST', body }),
      invalidatesTags: ['SyncKeys'],
    }),
    revokeSyncKey: builder.mutation<{ revoked: true }, string>({
      query: (keyId) => ({ url: `/sync/keys/${encodeURIComponent(keyId)}`, method: 'DELETE' }),
      invalidatesTags: ['SyncKeys'],
    }),

    getSyncConnections: builder.query<ConnectionsResponse, void>({
      query: () => '/sync/connections',
      providesTags: ['SyncConnections'],
    }),
    bindSyncConnection: builder.mutation<ConnectionView, BindRequest>({
      query: ({ ref, ...body }) => ({ url: `/sync/connections/${encodeURIComponent(ref)}/bind`, method: 'POST', body }),
      transformResponse: (r: { connection: ConnectionView }) => r.connection,
      // A new account may have been created.
      invalidatesTags: ['SyncConnections', { type: 'Accounts', id: 'LIST' }],
    }),
    ignoreSyncConnection: builder.mutation<ConnectionView, string>({
      query: (ref) => ({ url: `/sync/connections/${encodeURIComponent(ref)}/ignore`, method: 'POST' }),
      transformResponse: (r: { connection: ConnectionView }) => r.connection,
      ...connectionAction,
    }),
    disconnectSyncConnection: builder.mutation<ConnectionView, string>({
      query: (ref) => ({ url: `/sync/connections/${encodeURIComponent(ref)}/disconnect`, method: 'POST' }),
      transformResponse: (r: { connection: ConnectionView }) => r.connection,
      ...connectionAction,
    }),
    backfillSyncConnection: builder.mutation<ConnectionView, { ref: string; fromDate: string }>({
      query: ({ ref, fromDate }) => ({ url: `/sync/connections/${encodeURIComponent(ref)}/backfill`, method: 'POST', body: { fromDate } }),
      transformResponse: (r: { connection: ConnectionView }) => r.connection,
      ...connectionAction,
    }),

    /** §11: the token is checked with the broker before it is saved; the new connection arrives already bound. */
    connectPull: builder.mutation<ConnectionView, PullConnectRequest>({
      query: (body) => ({ url: '/sync/pulls/connect', method: 'POST', body }),
      transformResponse: (r: { connection: ConnectionView }) => r.connection,
      invalidatesTags: ['SyncConnections', { type: 'Accounts', id: 'LIST' }],
    }),
    updatePullToken: builder.mutation<ConnectionView, { ref: string; credentials: Record<string, string> }>({
      query: ({ ref, credentials }) => ({ url: `/sync/pulls/${encodeURIComponent(ref)}/token`, method: 'PUT', body: { credentials } }),
      transformResponse: (r: { connection: ConnectionView }) => r.connection,
      ...connectionAction,
    }),
    /** A refused token also sets `needsToken` on the server, so the list is read again. */
    testPullConnection: builder.mutation<{ ok: true; tokenExpiresAt: string | null }, string>({
      query: (ref) => ({ url: `/sync/pulls/${encodeURIComponent(ref)}/test`, method: 'POST' }),
      ...connectionAction,
    }),

    /** §12.7: polls at the next 15-minute tick instead of the usual schedule. */
    syncPullNow: builder.mutation<ConnectionView, string>({
      query: (ref) => ({ url: `/sync/pulls/${encodeURIComponent(ref)}/sync`, method: 'POST' }),
      transformResponse: (r: { connection: ConnectionView }) => r.connection,
      ...connectionAction,
    }),
    /** §12.3: `[]` means Rithmic is not offered. */
    getRithmicGateways: builder.query<RithmicGateway[], void>({
      query: () => '/sync/pulls/rithmic/gateways',
      transformResponse: (r: { gateways: RithmicGateway[] }) => r.gateways,
    }),
    getRithmicSystems: builder.query<string[], string>({
      query: (gateway) => `/sync/pulls/rithmic/systems?gateway=${encodeURIComponent(gateway)}`,
      transformResponse: (r: { systems: string[] }) => r.systems,
    }),

    getSyncHeld: builder.query<HeldView[], void>({
      query: () => '/sync/held',
      transformResponse: (r: { items: HeldView[] }) => r.items,
      providesTags: ['SyncHeld'],
    }),
    keepSyncHeld: builder.mutation<{ tradeId: string }, string>({
      query: (heldId) => ({ url: `/sync/held/${encodeURIComponent(heldId)}/keep`, method: 'POST' }),
      invalidatesTags: ['SyncHeld', 'SyncConnections', { type: 'Trades', id: 'LIST' }, { type: 'Trades', id: 'PAGINATED_LIST' }, 'Stats'],
    }),
    discardSyncHeld: builder.mutation<{ discarded: true }, string>({
      query: (heldId) => ({ url: `/sync/held/${encodeURIComponent(heldId)}/discard`, method: 'POST' }),
      invalidatesTags: ['SyncHeld', 'SyncConnections'],
    }),
  }),
});

export const {
  useGetSyncKeysQuery,
  useCreateSyncKeyMutation,
  useRevokeSyncKeyMutation,
  useGetSyncConnectionsQuery,
  useBindSyncConnectionMutation,
  useIgnoreSyncConnectionMutation,
  useDisconnectSyncConnectionMutation,
  useBackfillSyncConnectionMutation,
  useConnectPullMutation,
  useUpdatePullTokenMutation,
  useTestPullConnectionMutation,
  useSyncPullNowMutation,
  useGetRithmicGatewaysQuery,
  useGetRithmicSystemsQuery,
  useGetSyncHeldQuery,
  useKeepSyncHeldMutation,
  useDiscardSyncHeldMutation,
} = syncApi;
