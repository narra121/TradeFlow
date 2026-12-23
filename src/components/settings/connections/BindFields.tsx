import { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { defaultHistory, HISTORY_OPTIONS } from '@/lib/sync/api';
import type { SyncHistory } from '@/lib/sync/types';
import type { TradingAccount } from '@/types/trade';

const NEW = 'new';
export const selectClass = 'h-9 w-full rounded-md border border-input bg-background px-2 text-sm [@media(pointer:coarse)]:min-h-11';

/** The binding fields of §5 bind and §11.1 connect: exactly one of accountId / newAccountName, plus the history to import. */
export type BindChoice = ({ accountId: string; newAccountName?: never } | { newAccountName: string; accountId?: never }) & { history: SyncHistory; fromDate?: string };

interface Options {
  /** Name proposed for a new TradeQut account. */
  defaultName: string;
  /** The platform has no history API: the history choice is fixed to `from_last_imported` and not shown. */
  noHistory?: boolean;
}

export function useBindChoice(accounts: TradingAccount[], { defaultName, noHistory }: Options) {
  const [choice, setChoice] = useState(NEW);
  const [newName, setNewName] = useState(defaultName);
  const [history, setHistoryValue] = useState<SyncHistory>(noHistory ? 'from_last_imported' : 'all');
  const [historyTouched, setHistoryTouched] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const picked = choice === NEW ? undefined : accounts.find((a) => a.id === choice);
  const hasTrades = (picked?.tradeCount ?? 0) > 0;
  const ready = (choice === NEW ? newName.trim() !== '' : !!picked) && (!hasTrades || confirmed) && (history !== 'from_date' || fromDate !== '');

  const chooseAccount = (value: string) => {
    setChoice(value);
    setConfirmed(false);
    if (!historyTouched && !noHistory) setHistoryValue(defaultHistory(accounts.find((a) => a.id === value)));
  };
  const setHistory = (value: SyncHistory) => {
    setHistoryValue(value);
    setHistoryTouched(true);
  };

  const when = history === 'from_date' ? { history, fromDate } : { history };
  const payload = (): BindChoice => (choice === NEW ? { newAccountName: newName.trim(), ...when } : { accountId: choice, ...when });

  return { choice, chooseAccount, newName, setNewName, history, setHistory, fromDate, setFromDate, confirmed, setConfirmed, hasTrades, ready, payload, noHistory: !!noHistory };
}

export type BindState = ReturnType<typeof useBindChoice>;

/** Import into / new account name / history / from date, and the confirm that an account with trades came from this login. */
export function BindFields({ id, accounts, state }: { id: string; accounts: TradingAccount[]; state: BindState }) {
  const { choice, chooseAccount, newName, setNewName, history, setHistory, fromDate, setFromDate, confirmed, setConfirmed, hasTrades, noHistory } = state;
  return (
    <>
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
            <select id={`${id}-history`} value={history} onChange={(e) => setHistory(e.target.value as SyncHistory)} className={selectClass}>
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
      {hasTrades && (
        <div className="flex items-start gap-2">
          <Checkbox id={`${id}-confirm`} checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} className="mt-0.5" />
          <Label htmlFor={`${id}-confirm`} className="text-13 font-normal leading-snug">The trades already in this account came from this login</Label>
        </div>
      )}
    </>
  );
}
