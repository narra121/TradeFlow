import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { pullErrorInfo } from '@/lib/sync/api';
import type { ConnectionView, PullPlatform } from '@/lib/sync/types';
import { useUpdatePullTokenMutation } from '@/store/api/syncApi';
import { PullFields, RithmicNotes, usePullCredentials } from './PullFields';

/** The credentials that name the broker account stay as connected; only the token (and the IBKR query ID) is asked for again. Rithmic asks for the login again (§12.3): connect point and system come from the connection, the username is never returned, and the account defaults to the connection's. */
function identityCredentials(c: ConnectionView): Record<string, string> {
  if (c.platform === 'dhan') return { clientId: c.brokerAccount };
  if (c.platform === 'ibkr') return { brokerAccountId: c.brokerAccount };
  return {};
}

/** Replace the token (or, for Rithmic, the login) of a pull connection the broker refused. */
export function PullTokenForm({ connection, onDone, onCancel }: { connection: ConnectionView; onDone: () => void; onCancel: () => void }) {
  const id = useId();
  const platform = connection.platform as PullPlatform;
  const [update, updateState] = useUpdatePullTokenMutation();
  const creds = usePullCredentials(platform, 'token', platform === 'rithmic' ? { ...(connection.gateway ? { gateway: connection.gateway } : {}), ...(connection.brokerName ? { systemName: connection.brokerName } : {}) } : {});
  const [failure, setFailure] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creds.ready) return;
    setFailure(null);
    setFieldErrors({});
    try {
      await update({ ref: connection.connectionRef, credentials: { ...identityCredentials(connection), ...creds.credentials() } }).unwrap();
      onDone();
    } catch (err) {
      const info = pullErrorInfo(err, platform);
      setFieldErrors(info.fields);
      setFailure(Object.keys(info.fields).length > 0 ? null : info.message);
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 space-y-3">
      <PullFields id={id} platform={platform} state={creds} mode="token" errors={fieldErrors} />
      {platform === 'rithmic' && <RithmicNotes />}
      {failure && <p role="alert" className="text-xs text-error">{failure}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!creds.ready || updateState.isLoading}>{platform === 'rithmic' ? 'Save login' : 'Save token'}</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
