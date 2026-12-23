import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { platformLabel, syncErrorMessage } from '@/lib/sync/api';
import type { ConnectionView } from '@/lib/sync/types';
import type { TradingAccount } from '@/types/trade';
import { useBindSyncConnectionMutation, useIgnoreSyncConnectionMutation } from '@/store/api/syncApi';
import { BindFields, useBindChoice } from './BindFields';

interface BindFormProps {
  connection: ConnectionView;
  accounts: TradingAccount[];
  /** A connection that was connected before: the form says binding it again starts fresh. */
  again?: boolean;
  /** Pending connections can be ignored from here. */
  canIgnore?: boolean;
}

/** Choose the TradeQut account (existing or new) and how much history to import for a detected broker account. */
export function BindForm({ connection, accounts, again, canIgnore }: BindFormProps) {
  const id = useId();
  const [bind, bindState] = useBindSyncConnectionMutation();
  const [ignore, ignoreState] = useIgnoreSyncConnectionMutation();
  const noHistory = connection.platform === 'ninjatrader';
  const state = useBindChoice(accounts, { defaultName: `${platformLabel(connection.platform)} ${connection.brokerAccount}`, noHistory });
  const [failure, setFailure] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.ready) return;
    setFailure(null);
    try {
      await bind({ ref: connection.connectionRef, ...state.payload() }).unwrap();
    } catch (err) {
      setFailure(syncErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 space-y-3">
      <BindFields id={id} accounts={accounts} state={state} />
      {noHistory && <p className="text-xs text-muted-foreground">NinjaTrader has no trade history API. For older trades, export the Executions tab and import the file.</p>}
      {again && <p className="text-xs text-muted-foreground">Connecting again starts fresh in the account you pick. Trades already imported stay where they are.</p>}
      {failure && <p role="alert" className="text-xs text-error">{failure}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!state.ready || bindState.isLoading}>Connect</Button>
        {canIgnore && (
          <Button type="button" size="sm" variant="outline" disabled={ignoreState.isLoading} onClick={() => ignore(connection.connectionRef).unwrap().catch((err) => setFailure(syncErrorMessage(err)))}>
            Ignore
          </Button>
        )}
      </div>
    </form>
  );
}
