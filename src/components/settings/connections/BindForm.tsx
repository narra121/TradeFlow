import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { defaultHistory, HISTORY_OPTIONS, platformLabel, syncErrorMessage } from '@/lib/sync/api';
import type { ConnectionView, SyncHistory } from '@/lib/sync/types';
import type { TradingAccount } from '@/types/trade';
import { useBindSyncConnectionMutation, useIgnoreSyncConnectionMutation } from '@/store/api/syncApi';

const NEW = 'new';
const selectClass = 'h-9 w-full rounded-md border border-input bg-background px-2 text-sm [@media(pointer:coarse)]:min-h-11';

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
  const [choice, setChoice] = useState(NEW);
  const [newName, setNewName] = useState(`${platformLabel(connection.platform)} ${connection.brokerAccount}`);
  const noHistory = connection.platform === 'ninjatrader';
  const [history, setHistory] = useState<SyncHistory>(noHistory ? 'from_last_imported' : 'all');
  const [historyTouched, setHistoryTouched] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const picked = choice === NEW ? undefined : accounts.find((a) => a.id === choice);
  const hasTrades = (picked?.tradeCount ?? 0) > 0;
  const ready = (choice === NEW ? newName.trim() !== '' : !!picked) && (!hasTrades || confirmed) && (history !== 'from_date' || fromDate !== '');

  const chooseAccount = (value: string) => {
    setChoice(value);
    setConfirmed(false);
    if (!historyTouched && !noHistory) setHistory(defaultHistory(accounts.find((a) => a.id === value)));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setFailure(null);
    const ref = connection.connectionRef;
    const when = history === 'from_date' ? { history, fromDate } : { history };
    try {
      await bind(choice === NEW ? { ref, newAccountName: newName.trim(), ...when } : { ref, accountId: choice, ...when }).unwrap();
    } catch (err) {
      setFailure(syncErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-into`} className="text-xs font-medium text-foreground-soft">Import into</Label>
          <select id={`${id}-into`} value={choice} onChange={(e) => chooseAccount(e.target.value)} className={selectClass}>
            <option value={NEW}>New account</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {a.tradeCount !== undefined ? ` · ${a.tradeCount} trades` : ''}
              </option>
            ))}
          </select>
        </div>
        {choice === NEW && (
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-name`} className="text-xs font-medium text-foreground-soft">New account name</Label>
            <Input id={`${id}-name`} value={newName} maxLength={60} autoComplete="off" onChange={(e) => setNewName(e.target.value)} />
          </div>
        )}
        {!noHistory && (
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-history`} className="text-xs font-medium text-foreground-soft">Import history from</Label>
            <select
              id={`${id}-history`}
              value={history}
              onChange={(e) => {
                setHistory(e.target.value as SyncHistory);
                setHistoryTouched(true);
              }}
              className={selectClass}
            >
              {HISTORY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        )}
        {history === 'from_date' && (
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-date`} className="text-xs font-medium text-foreground-soft">From date</Label>
            <Input id={`${id}-date`} type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
        )}
      </div>

      {noHistory && <p className="text-xs text-muted-foreground">NinjaTrader has no trade history API. For older trades, export the Executions tab and import the file.</p>}
      {hasTrades && (
        <div className="flex items-start gap-2">
          <Checkbox id={`${id}-confirm`} checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} className="mt-0.5" />
          <Label htmlFor={`${id}-confirm`} className="text-13 font-normal leading-snug">The trades already in this account came from this login</Label>
        </div>
      )}
      {again && <p className="text-xs text-muted-foreground">Connecting again starts fresh in the account you pick. Trades already imported stay where they are.</p>}
      {failure && <p role="alert" className="text-xs text-error">{failure}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!ready || bindState.isLoading}>Connect</Button>
        {canIgnore && (
          <Button type="button" size="sm" variant="outline" disabled={ignoreState.isLoading} onClick={() => ignore(connection.connectionRef).unwrap().catch((err) => setFailure(syncErrorMessage(err)))}>
            Ignore
          </Button>
        )}
      </div>
    </form>
  );
}
