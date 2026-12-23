import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { priceLine, yearlySavingPercent } from '@/components/billing/freeLimits';
import { describePlanSignal } from '@/components/billing/planSignalCopy';
import { readInterval, saveInterval, useUpgrade } from '@/components/billing/useUpgrade';
import { SegmentedControl } from '@/components/ui/segmented-control';
import type { Interval } from '@/content/product-facts';
import { useEntitlements } from '@/hooks/useEntitlements';
import { PLAN_SIGNAL_EVENT, type PlanSignal } from '@/lib/planErrors';

/** Mounted once in the app shell: every mutation that gets a 402 (quota, plan or TRIAL_EXPIRED) opens this dialog. */
export function UpgradeDialog() {
  const [signal, setSignal] = useState<PlanSignal | null>(null);
  // The interval chosen here is the one checkout uses and the one Plan & billing shows next (D.11).
  const [interval, setChosen] = useState<Interval>(readInterval);
  const ent = useEntitlements();
  const up = useUpgrade();
  const refetch = useRef(ent.refetch);
  refetch.current = ent.refetch;

  useEffect(() => {
    const onSignal = (e: Event) => {
      const detail = (e as CustomEvent<PlanSignal>).detail;
      if (detail.kind === 'mutation') {
        up.clearError();
        // Plan & billing may have changed the saved interval since the dialog was mounted.
        setChosen(readInterval());
        setSignal(detail);
        // The server said read-only: bring the app's plan up to date, so every screen shows it.
        if (detail.code === 'TRIAL_EXPIRED') refetch.current();
      }
    };
    window.addEventListener(PLAN_SIGNAL_EVENT, onSignal);
    return () => window.removeEventListener(PLAN_SIGNAL_EVENT, onSignal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The dialog fades out after `signal` is cleared; it keeps the last words until it is gone instead of emptying.
  const last = useRef<PlanSignal | null>(null);
  if (signal) last.current = signal;
  const text = last.current ? describePlanSignal(last.current, { proEnded: !!ent.proEndedAt }) : null;
  const price = priceLine(ent.currency, interval);
  const save = yearlySavingPercent(ent.currency);
  const choose = (i: Interval) => {
    saveInterval(i);
    setChosen(i);
  };

  return (
    <Dialog open={!!signal} onOpenChange={(open) => !open && setSignal(null)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{text?.title}</DialogTitle>
          <DialogDescription>{text?.body}</DialogDescription>
        </DialogHeader>
        <SegmentedControl
          className="w-fit"
          label="Billing interval"
          size="sm"
          value={interval}
          onChange={(v) => choose(v as Interval)}
          options={[
            { value: 'month', label: 'Monthly' },
            { value: 'year', label: `Yearly · save ${save}%`, ariaLabel: `Yearly, save ${save} percent` },
          ]}
        />
        <p className="text-13 text-muted-foreground" aria-live="polite">
          {`Pro is ${price.main}`}
          {price.sub ? ` (${price.sub}).` : '.'}
        </p>
        {up.error && <p role="alert" className="text-13 text-error">{up.error}</p>}
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={() => setSignal(null)}>
            Not now
          </Button>
          <Button type="button" variant="accent" disabled={up.busy === 'checkout'} onClick={up.upgrade}>
            {up.busy === 'checkout' ? 'Opening checkout…' : 'Upgrade to Pro'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
