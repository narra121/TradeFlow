import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { RITHMIC_PASSWORD_NOTE, RITHMIC_SESSION_WARNING } from '@/lib/sync/api';
import { RithmicBranding } from './RithmicBranding';
import type { PullPlatform } from '@/lib/sync/types';
import { cn } from '@/lib/utils';
import { useGetRithmicGatewaysQuery, useGetRithmicSystemsQuery } from '@/store/api/syncApi';
import { selectClass } from './BindFields';

interface FieldSpec {
  name: string;
  label: string;
  /** Pasted secrets: masked, not remembered by the browser. */
  secret?: boolean;
  /** A typed password: masked with a Show toggle and sent exactly as typed (no trimming). */
  password?: boolean;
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
  rithmic: [
    { name: 'username', label: 'Username' },
    { name: 'password', label: 'Password', secret: true, password: true },
  ],
};

/** `token`: replacing the token of an existing connection; the rest of the identity stays as connected. */
export type PullMode = 'connect' | 'token';

const TOKEN_FIELDS: Record<PullPlatform, string[]> = { dhan: ['accessToken'], ibkr: ['token', 'queryId'], oanda: ['token'], rithmic: ['username', 'password'] };

const fieldsFor = (platform: PullPlatform, mode: PullMode): FieldSpec[] => (mode === 'connect' ? FIELDS[platform] : FIELDS[platform].filter((f) => TOKEN_FIELDS[platform].includes(f.name)));

/**
 * The credential inputs of one pull platform; the token lives only in this component's state and leaves with it.
 * `initial` pre-fills values (the connect point and system of a Rithmic connection whose password is re-entered).
 */
export function usePullCredentials(platform: PullPlatform, mode: PullMode = 'connect', initial: Record<string, string> = {}) {
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [environment, setEnvironment] = useState<'practice' | 'live'>('practice');
  const [account, setAccount] = useState('');
  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));
  const { data: gateways = [] } = useGetRithmicGatewaysQuery(undefined, { skip: platform !== 'rithmic' });
  const gateway = values.gateway ?? gateways[0]?.id ?? '';
  const systemName = values.systemName ?? '';
  /** The systems differ per connect point, so a chosen system does not survive a change of it. */
  const setGateway = (id: string) => setValues((v) => ({ ...v, gateway: id, systemName: '' }));

  const credentials = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const f of fieldsFor(platform, mode)) out[f.name] = f.password ? values[f.name] ?? '' : (values[f.name] ?? '').trim();
    if (platform === 'oanda' && mode === 'connect') out.environment = environment;
    if (platform === 'rithmic') {
      out.gateway = gateway;
      out.systemName = systemName;
    }
    if (account && mode === 'connect') out.brokerAccountId = account;
    return out;
  };
  const ready = fieldsFor(platform, mode).every((f) => (values[f.name] ?? '').trim() !== '') && (platform !== 'rithmic' || (gateway !== '' && systemName !== ''));
  return { values, set, environment, setEnvironment, account, setAccount, gateways, gateway, setGateway, systemName, credentials, ready };
}

export type PullCredentialState = ReturnType<typeof usePullCredentials>;

interface PullFieldsProps {
  id: string;
  platform: PullPlatform;
  state: PullCredentialState;
  mode?: PullMode;
  /** Field errors from the server keyed by credential name. */
  errors?: Record<string, string>;
  /** ACCOUNT_REQUIRED (OANDA, Rithmic): the accounts the login covers. */
  accounts?: string[];
}

/** Masked input with a Show toggle. */
function PasswordInput({ id, value, onChange, invalid, describedBy }: { id: string; value: string; onChange: (v: string) => void; invalid: boolean; describedBy?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? 'text' : 'password'}
        autoComplete="off"
        spellCheck={false}
        className="pr-14"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
      />
      <Button type="button" variant="ghost" size="sm" className="absolute right-1 top-1/2 h-7 -translate-y-1/2 px-2" aria-pressed={show} onClick={() => setShow((s) => !s)}>
        {show ? 'Hide' : 'Show'}
      </Button>
    </div>
  );
}

/** Connect point (`gateways`) and the searchable list of that connect point's systems (broker and prop-firm names). */
function RithmicTarget({ id, state, errors }: { id: string; state: PullCredentialState; errors: Record<string, string> }) {
  const { gateways, gateway, setGateway, systemName, set } = state;
  const systems = useGetRithmicSystemsQuery(gateway, { skip: gateway === '' });
  const [search, setSearch] = useState('');
  const shown = (systems.data ?? []).filter((s) => s.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${id}-gateway`} className="text-xs font-medium text-foreground-soft">Connect point</Label>
        <select id={`${id}-gateway`} value={gateway} onChange={(e) => { setGateway(e.target.value); setSearch(''); }} className={selectClass}>
          {gateways.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </select>
        {errors.gateway && <p className="text-xs text-error">{errors.gateway}</p>}
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={`${id}-system-search`} className="text-xs font-medium text-foreground-soft">System</Label>
        <Input id={`${id}-system-search`} type="search" autoComplete="off" spellCheck={false} placeholder="Search for your broker or prop firm" value={search} onChange={(e) => setSearch(e.target.value)} />
        {systems.isFetching ? (
          <Skeleton className="h-24" role="status" aria-label="Loading systems" />
        ) : systems.isError ? (
          <p role="alert" className="text-xs text-error">
            The list of systems did not load.{' '}
            <button type="button" className="font-medium underline" onClick={() => void systems.refetch()}>Try again</button>
          </p>
        ) : shown.length === 0 ? (
          <p className="text-xs text-muted-foreground">No system matches.</p>
        ) : (
          <ul role="listbox" aria-label="Systems" className="max-h-32 overflow-y-auto rounded-md border border-input">
            {shown.map((s) => (
              <li key={s} role="none">
                <button type="button" role="option" aria-selected={s === systemName} onClick={() => { set('systemName', s); setSearch(s); }} className={cn('w-full px-3 py-1.5 text-left text-sm hover:bg-secondary [@media(pointer:coarse)]:min-h-11', s === systemName && 'bg-secondary font-medium')}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}
        {errors.systemName && <p className="text-xs text-error">{errors.systemName}</p>}
      </div>
    </>
  );
}

export function PullFields({ id, platform, state, mode = 'connect', errors = {}, accounts }: PullFieldsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {platform === 'rithmic' && <RithmicTarget id={id} state={state} errors={errors} />}
      {fieldsFor(platform, mode).map((f) => (
        <div key={f.name} className="space-y-1.5">
          <Label htmlFor={`${id}-${f.name}`} className="text-xs font-medium text-foreground-soft">{f.label}</Label>
          {f.password ? (
            <PasswordInput id={`${id}-${f.name}`} value={state.values[f.name] ?? ''} onChange={(v) => state.set(f.name, v)} invalid={!!errors[f.name]} describedBy={errors[f.name] ? `${id}-${f.name}-err` : undefined} />
          ) : (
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
          )}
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
      {(platform === 'oanda' || platform === 'rithmic') && mode === 'connect' && accounts && (
        <div className="space-y-1.5">
          <Label htmlFor={`${id}-account`} className="text-xs font-medium text-foreground-soft">{platform === 'oanda' ? 'OANDA account' : 'Rithmic account'}</Label>
          <select id={`${id}-account`} value={state.account} onChange={(e) => state.setAccount(e.target.value)} className={selectClass}>
            <option value="">Choose an account</option>
            {accounts.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          {errors.brokerAccountId && <p className="text-xs text-error">{errors.brokerAccountId}</p>}
        </div>
      )}
    </div>
  );
}

/** The Rithmic session warning (§12.8), what happens to the password, and Rithmic's logos and notices. */
export function RithmicNotes() {
  return (
    <div className="space-y-1.5 text-xs text-muted-foreground">
      <p>{RITHMIC_SESSION_WARNING}</p>
      <p>{RITHMIC_PASSWORD_NOTE}</p>
      <RithmicBranding />
    </div>
  );
}
