import { Link } from 'react-router-dom';
import { useEntitlements } from '@/hooks/useEntitlements';
import { ApiKeysPanel } from './connections/ApiKeysPanel';
import { ConnectionsPanel } from './connections/ConnectionsPanel';
import { NeedsReviewPanel } from './connections/NeedsReviewPanel';

/** Settings → Connections: platform add-ons, the trades held for review, and the API keys the add-ons sign in with. */
export function ConnectionsSection() {
  const ent = useEntitlements();
  const needsPlan = !ent.isLoading && !ent.can('auto_sync');
  return (
    <div>
      {needsPlan && (
        <p className="mb-4 rounded-lg border border-border bg-muted/40 px-3 py-2 text-13">
          Automatic sync is part of Pro. Add-ons pause until you upgrade.{' '}
          <Link to="/app/settings/billing" className="font-medium text-primary hover:underline">See plans</Link>
        </p>
      )}
      <ConnectionsPanel />
      <NeedsReviewPanel />
      <ApiKeysPanel />
    </div>
  );
}
