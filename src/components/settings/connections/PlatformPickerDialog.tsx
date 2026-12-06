import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PLATFORMS } from '@/lib/sync/api';

interface PlatformPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Each platform links to its public setup guide; the account shows up under Connections once the add-on is running. */
export function PlatformPickerDialog({ open, onOpenChange }: PlatformPickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect a platform</DialogTitle>
          <DialogDescription>Pick your platform for the download and the setup steps. Once the add-on is running, your account appears here to connect.</DialogDescription>
        </DialogHeader>
        <ul className="divide-y divide-border rounded-lg border border-border">
          {PLATFORMS.map((p) => (
            <li key={p.id}>
              <Link to={p.guide} className="flex min-h-11 items-center justify-between px-3 py-2 text-sm hover:bg-muted" onClick={() => onOpenChange(false)}>
                {p.label}
                <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">Using another platform? Import its file from Import trades.</p>
      </DialogContent>
    </Dialog>
  );
}
