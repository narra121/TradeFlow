import { useState } from 'react';
import { Copy, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { SectionHeading } from '@/components/settings/primitives';
import { ConfirmDialog } from './ConfirmDialog';
import { relativeTime, syncErrorMessage } from '@/lib/sync/api';
import type { ApiKeyView } from '@/lib/sync/types';
import { useCreateSyncKeyMutation, useGetSyncKeysQuery, useRevokeSyncKeyMutation } from '@/store/api/syncApi';

const NAME_MAX = 60;

/** Generate, copy once, revoke. The secret lives in this component's state until the dialog closes; the list never carries it. */
export function ApiKeysPanel() {
  const { data: keys, isLoading, isError, error, refetch } = useGetSyncKeysQuery();
  const [create, createState] = useCreateSyncKeyMutation();
  const [revoke] = useRevokeSyncKeyMutation();
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<ApiKeyView | null>(null);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const closeNaming = () => {
    setNaming(false);
    setName('');
    setCreateError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setCreateError('Give the key a name, such as the computer it is for.');
    setCreateError(null);
    const request = create({ name: trimmed });
    try {
      const made = await request.unwrap();
      setSecret(made.secret);
      closeNaming();
    } catch (err) {
      setCreateError(syncErrorMessage(err));
    } finally {
      // RTK Query keeps a mutation's result in the store; the secret must live only in this component's state.
      request.reset();
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret ?? '');
      toast('Key copied');
    } catch {
      toast('Select the key and copy it by hand');
    }
  };

  return (
    <section aria-labelledby="keys-h" className="mt-8">
      <div className="flex items-start justify-between gap-3">
        <SectionHeading id="keys-h" title="API keys" hint="A platform add-on signs in with a key. A key can only send trades. Keep it private." />
        <Button type="button" size="sm" onClick={() => setNaming(true)}>
          Generate key
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-16" />
      ) : isError ? (
        <ErrorState title="Couldn’t load your API keys" error={error} onRetry={() => void refetch()} />
      ) : keys && keys.length > 0 ? (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {keys.map((k) => (
            <li key={k.keyId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-13 font-medium">{k.name}</p>
                <p className="text-xs text-muted-foreground">
                  <span className="font-mono">tq_live_…{k.last4}</span> · {k.lastUsedAt ? `used ${relativeTime(k.lastUsedAt)}` : 'never used'}
                </p>
              </div>
              <Button type="button" size="sm" variant="outline" aria-label={`Revoke ${k.name}`} onClick={() => { setRevokeError(null); setRevoking(k); }}>
                Revoke
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No API keys yet" description="Generate a key, then paste it into the add-on for your platform." />
      )}
      {revokeError && <p role="alert" className="mt-2 text-xs text-error">{revokeError}</p>}

      <Dialog open={naming} onOpenChange={(v) => !v && closeNaming()}>
        <DialogContent>
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Generate an API key</DialogTitle>
              <DialogDescription>Name it after where it will be used, so you can tell keys apart later.</DialogDescription>
            </DialogHeader>
            <Field label="Name">
              {(a) => <Input {...a} value={name} maxLength={NAME_MAX} autoComplete="off" placeholder="MT5 on my laptop" onChange={(e) => setName(e.target.value)} />}
            </Field>
            {createError && <p role="alert" className="text-xs text-error">{createError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeNaming}>Cancel</Button>
              <Button type="submit" disabled={createState.isLoading}>Create key</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={secret !== null} onOpenChange={(v) => !v && setSecret(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Your new API key</DialogTitle>
            <DialogDescription>Copy it now. This is the only time it is shown. If you lose it, revoke it and generate another.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-2">
            <KeyRound className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <code className="min-w-0 flex-1 break-all font-mono text-xs">{secret}</code>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={copy}>
              <Copy aria-hidden="true" /> Copy
            </Button>
            <Button type="button" onClick={() => setSecret(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={revoking !== null}
        title={`Revoke “${revoking?.name ?? ''}”?`}
        description="The add-on using this key stops syncing until you give it another key. Trades already synced stay."
        confirmLabel="Revoke key"
        onCancel={() => setRevoking(null)}
        onConfirm={() => {
          const target = revoking;
          setRevoking(null);
          if (target) revoke(target.keyId).unwrap().catch((err) => setRevokeError(syncErrorMessage(err)));
        }}
      />
    </section>
  );
}
