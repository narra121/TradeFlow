import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PullPlatform } from '@/lib/sync/types';
import { selectClass } from './BindFields';

interface FieldSpec {
  name: string;
  label: string;
  /** Pasted secrets: masked, not remembered by the browser. */
  secret?: boolean;
  placeholder?: string;
}

const FIELDS: Record<PullPlatform, FieldSpec[]> = {
  dhan: [
    { name: 'clientId', label: 'Dhan client ID' },
    { name: 'accessToken', label: 'Access token', secret: true },
  ],
  ibkr: [
    { name: 'token', label: 'Flex Web Service token', secret: true },
    { name: 'queryId', label: 'Flex Query ID' },
    { name: 'brokerAccountId', label: 'IBKR account ID', placeholder: 'U1234567' },
  ],
  oanda: [{ name: 'token', label: 'API token', secret: true }],
};

/** `token`: replacing the token of an existing connection; the rest of the identity stays as connected. */
export type PullMode = 'connect' | 'token';

const TOKEN_FIELDS: Record<PullPlatform, string[]> = { dhan: ['accessToken'], ibkr: ['token', 'queryId'], oanda: ['token'] };

const fieldsFor = (platform: PullPlatform, mode: PullMode): FieldSpec[] => (mode === 'connect' ? FIELDS[platform] : FIELDS[platform].filter((f) => TOKEN_FIELDS[platform].includes(f.name)));

/** The credential inputs of one pull platform; the token lives only in this component's state and leaves with it. */
export function usePullCredentials(platform: PullPlatform, mode: PullMode = 'connect') {
  const [values, setValues] = useState<Record<string, string>>({});
  const [environment, setEnvironment] = useState<'practice' | 'live'>('practice');
  const [oandaAccount, setOandaAccount] = useState('');
  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));

  const credentials = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const f of fieldsFor(platform, mode)) out[f.name] = (values[f.name] ?? '').trim();
    if (platform === 'oanda' && mode === 'connect') {
      out.environment = environment;
      if (oandaAccount) out.brokerAccountId = oandaAccount;
    }
    return out;
  };
  const ready = fieldsFor(platform, mode).every((f) => (values[f.name] ?? '').trim() !== '');
  return { values, set, environment, setEnvironment, oandaAccount, setOandaAccount, credentials, ready };
}

export type PullCredentialState = ReturnType<typeof usePullCredentials>;

interface PullFieldsProps {
  id: string;
  platform: PullPlatform;
  state: PullCredentialState;
  mode?: PullMode;
  /** Field errors from the server keyed by credential name. */
  errors?: Record<string, string>;
  /** OANDA ACCOUNT_REQUIRED: the accounts the token covers. */
  oandaAccounts?: string[];
}

export function PullFields({ id, platform, state, mode = 'connect', errors = {}, oandaAccounts }: PullFieldsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fieldsFor(platform, mode).map((f) => (
        <div key={f.name} className="space-y-1.5">
          <Label htmlFor={`${id}-${f.name}`} className="text-xs font-medium text-foreground-soft">{f.label}</Label>
          <Input
            id={`${id}-${f.name}`}
            type={f.secret ? 'password' : 'text'}
            autoComplete="off"
            spellCheck={false}
            placeholder={f.placeholder}
            value={state.values[f.name] ?? ''}
            onChange={(e) => state.set(f.name, e.target.value)}
            aria-invalid={errors[f.name] ? true : undefined}
            aria-describedby={errors[f.name] ? `${id}-${f.name}-err` : undefined}
          />
          {errors[f.name] && <p id={`${id}-${f.name}-err`} className="text-xs text-error">{errors[f.name]}</p>}
        </div>
      ))}
      {platform === 'oanda' && mode === 'connect' && (
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-environment`} className="text-xs font-medium text-foreground-soft">Environment</Label>
          <select id={`${id}-environment`} value={state.environment} onChange={(e) => state.setEnvironment(e.target.value as 'practice' | 'live')} className={selectClass}>
            <option value="practice">Practice</option>
            <option value="live">Live</option>
          </select>
        </div>
      )}
      {platform === 'oanda' && mode === 'connect' && oandaAccounts && (
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-account`} className="text-xs font-medium text-foreground-soft">OANDA account</Label>
          <select id={`${id}-account`} value={state.oandaAccount} onChange={(e) => state.setOandaAccount(e.target.value)} className={selectClass}>
            <option value="">Choose an account</option>
            {oandaAccounts.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}
