import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Money } from '@/components/ui/money';
import { Skeleton } from '@/components/ui/skeleton';
import { SectionHeading } from '@/components/settings/primitives';
import { formatDateTime } from '@/lib/format';
import { syncErrorMessage } from '@/lib/sync/api';
import type { HeldReason, HeldView } from '@/lib/sync/types';
import { useDiscardSyncHeldMutation, useGetSyncHeldQuery, useKeepSyncHeldMutation } from '@/store/api/syncApi';

const REASON_TEXT: Record<HeldReason, string> = {
  possible_duplicate: 'Looks like a trade you already have, opened within two minutes.',
  overlap: 'Overlaps trades you already have.',
  orphan: 'Closed a position we never saw open.',
};

const keepLabel = (item: HeldView) => (item.reason === 'possible_duplicate' ? 'Keep both' : 'Keep');

/** Synced trades the server held back instead of saving or skipping: keep it, or discard it for good. */
export function NeedsReviewPanel() {
  const { data: items, isLoading, isError, error, refetch } = useGetSyncHeldQuery();
  const [keep] = useKeepSyncHeldMutation();
  const [discard] = useDiscardSyncHeldMutation();
  const [busy, setBusy] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const act = async (item: HeldView, run: () => Promise<unknown>) => {
    setBusy(item.heldId);
    setFailure(null);
    try {
      await run();
    } catch (err) {
      setFailure(syncErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby="review-h" className="mt-8">
      <SectionHeading id="review-h" title="Needs review" hint="Trades the add-on sent that may already be in your journal." />
      {isLoading ? (
        <Skeleton className="h-16" />
      ) : isError ? (
        <ErrorState title="Couldn’t load the review list" error={error} onRetry={() => void refetch()} />
      ) : items && items.length > 0 ? (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {items.map((item) => (
            <li key={item.heldId} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0 space-y-0.5">
                <p className="flex flex-wrap items-baseline gap-x-2 text-13">
                  <span className="font-medium">{item.trade.symbol}</span>
                  <span className="text-muted-foreground">{item.trade.side === 'BUY' ? 'Long' : 'Short'} · {item.trade.quantity}</span>
                  <Money value={item.trade.pnl} />
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(item.trade.openDate)} · {item.accountName}
                </p>
                <p className="text-xs text-foreground-soft">
                  {REASON_TEXT[item.reason]}
                  {item.candidateTradeId && (
                    <>
                      {' '}
                      <a href={`/app/tradelog?trade=${encodeURIComponent(item.candidateTradeId)}`} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                        See the trade you have
                      </a>
                    </>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <Button type="button" size="sm" aria-label={`${keepLabel(item)}, ${item.trade.symbol}`} disabled={busy === item.heldId} onClick={() => act(item, () => keep(item.heldId).unwrap())}>
                  {keepLabel(item)}
                </Button>
                <Button type="button" size="sm" variant="outline" aria-label={`Discard ${item.trade.symbol}`} disabled={busy === item.heldId} onClick={() => act(item, () => discard(item.heldId).unwrap())}>
                  Discard
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Nothing to review" description="Trades that look like duplicates wait here until you decide." />
      )}
      {failure && <p role="alert" className="mt-2 text-xs text-error">{failure}</p>}
    </section>
  );
}
