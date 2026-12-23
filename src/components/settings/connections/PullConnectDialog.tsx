import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { PULL_PLATFORMS, pullErrorInfo } from '@/lib/sync/api';
import type { PullPlatform } from '@/lib/sync/types';
import type { TradingAccount } from '@/types/trade';
import { useConnectPullMutation, useGetRithmicGatewaysQuery } from '@/store/api/syncApi';
import { BindFields, selectClass, useBindChoice } from './BindFields';
import { PullFields, RithmicNotes, usePullCredentials } from './PullFields';

interface PullConnectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: TradingAccount[];
  /** A disconnected connection is connected again: its platform is preselected. */
  initialPlatform?: PullPlatform;
}

function PullConnectForm({ platform, accounts, onDone }: { platform: PullPlatform; accounts: TradingAccount[]; onDone: () => void }) {
  const id = useId();
  const info = PULL_PLATFORMS.find((p) => p.id === platform)!;
  const [connect, connectState] = useConnectPullMutation();
  const creds = usePullCredentials(platform);
  const bind = useBindChoice(accounts, { defaultName: info.label });
  const [failure, setFailure] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [accountChoices, setAccountChoices] = useState<string[]>();

  const ready = creds.ready && bind.ready && (!accountChoices || creds.account !== '');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setFailure(null);
    setFieldErrors({});
    try {
      await connect({ platform, credentials: creds.credentials(), ...bind.payload() }).unwrap();
      onDone();
    } catch (err) {
      const e2 = pullErrorInfo(err, platform);
      if (e2.code === 'ACCOUNT_REQUIRED' && e2.accounts) {
        setAccountChoices(e2.accounts);
        setFailure(platform === 'rithmic' ? 'This login has several Rithmic accounts. Choose one, then connect again.' : 'This token covers several OANDA accounts. Choose one, then connect again.');
      } else {
        setFieldErrors(e2.fields);
        setFailure(Object.keys(e2.fields).length > 0 ? null : e2.message);
      }
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <ol className="list-decimal space-y-1 pl-5 text-13 text-foreground-soft">
        {info.steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
      <p className="text-xs text-muted-foreground">{info.cadence}</p>
      <PullFields id={id} platform={platform} state={creds} errors={fieldErrors} accounts={accountChoices} />
      {platform === 'rithmic' && <RithmicNotes />}
      <BindFields id={id} accounts={accounts} state={bind} />
      {failure && <p role="alert" className="text-xs text-error">{failure}</p>}
      <Button type="submit" size="sm" disabled={!ready || connectState.isLoading}>Connect</Button>
    </form>
  );
}

/** Connect Dhan, IBKR or OANDA with a token pasted here, or Rithmic with its login: TradeQut checks it with the broker before saving it. Rithmic is offered only when the server lists a connect point. */
export function PullConnectDialog({ open, onOpenChange, accounts, initialPlatform }: PullConnectDialogProps) {
  const [platform, setPlatform] = useState<PullPlatform>(initialPlatform ?? 'dhan');
  const id = useId();
  const { data: gateways } = useGetRithmicGatewaysQuery();
  const offered = PULL_PLATFORMS.filter((p) => p.id !== 'rithmic' || (gateways?.length ?? 0) > 0 || initialPlatform === 'rithmic');
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Connect a broker account</DialogTitle>
          <DialogDescription>
            TradeQut reads your closed trades from the broker with a token you paste here{offered.some((p) => p.id === 'rithmic') ? ', or with your Rithmic login' : ''}. No add-on is needed.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-broker`} className="text-xs font-medium text-foreground-soft">Broker</Label>
          <select id={`${id}-broker`} value={platform} onChange={(e) => setPlatform(e.target.value as PullPlatform)} className={selectClass}>
            {offered.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
        <PullConnectForm key={platform} platform={platform} accounts={accounts} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
