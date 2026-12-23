import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { NormalizedTrade } from '@/types/import';
import { makeRows, summarise } from '@/lib/import/rows';
import { MobileReview } from '../MobileReview';
import { ReviewGrid } from '../ReviewGrid';
import { StatusChips } from '../StatusChips';

const trade = (p: Partial<NormalizedTrade> = {}): NormalizedTrade => ({
  symbol: 'EURUSD', side: 'BUY', quantity: 0.1, entryPrice: 1.08, exitPrice: 1.09, openDate: '2026-10-02T03:45:00.000Z', closeDate: '2026-10-02T06:10:00.000Z',
  outcome: 'TP', pnl: 98, stopLoss: null, takeProfit: null, tags: [], assetClass: 'forex', fees: 2, grossPnl: 100, externalId: 'a', importSource: 'mt5', ...p,
});
const rows = () => makeRows([trade({ externalId: '1' }), trade({ externalId: '2', deletedEarlier: true }), trade({ externalId: '3', possibleDuplicateOf: 't_77' })], 'f.csv');

describe('sync statuses in the review', () => {
  it('the grid labels a deleted-earlier row and links a possible duplicate to the trade it matches', () => {
    render(<ReviewGrid rows={rows()} total={3} page={1} onPage={() => undefined} currency="USD" selection={new Set()} onSelect={() => undefined} onToggleSelectAll={() => undefined} onInclude={() => undefined} onEdit={() => undefined} />);
    expect(screen.getByRole('checkbox', { name: /Include row 2/ })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Include row 3/ })).not.toBeChecked();
    expect(screen.getByText('Deleted earlier')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /possible duplicate/i });
    expect(link).toHaveAttribute('href', '/app/tradelog?trade=t_77');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('the phone list shows the same labels and the link', () => {
    render(<MobileReview rows={rows()} onInclude={vi.fn()} onEdit={vi.fn()} />);
    expect(screen.getByText('Deleted earlier')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /possible duplicate/i })).toHaveAttribute('href', '/app/tradelog?trade=t_77');
  });

  it('the status chips filter by the two new statuses, with counts', async () => {
    const onChange = vi.fn();
    render(<StatusChips value="all" onChange={onChange} summary={summarise(rows())} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Deleted earlier, 1 row' }));
    expect(onChange).toHaveBeenCalledWith('deletedEarlier');
    expect(screen.getByRole('radio', { name: 'Possible duplicate, 1 row' })).toBeInTheDocument();
  });
});
