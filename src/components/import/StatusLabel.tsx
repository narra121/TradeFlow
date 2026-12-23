import { STATUS_LABEL } from '@/lib/import/labels';
import type { ReviewRow, RowStatus } from '@/lib/import/rows';

/** The status text of a row; a possible duplicate links to the trade it matches (new tab, so the review stays open). */
export function StatusLabel({ row, status }: { row: ReviewRow; status: RowStatus }) {
  const match = row.trade.possibleDuplicateOf;
  if (status === 'possibleDuplicate' && match) {
    return (
      <a href={`/app/tradelog?trade=${encodeURIComponent(match)}`} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground" aria-label="Possible duplicate: open the matching trade in a new tab">
        {STATUS_LABEL[status]}
      </a>
    );
  }
  return <>{STATUS_LABEL[status]}</>;
}
