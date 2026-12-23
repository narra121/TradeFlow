import { useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * Rithmic's branding for apps that use R | Protocol: the "Trading Platform by Rithmic" and "Powered by OMNE" logos and
 * the copyright notices, shown wherever a user connects to Rithmic or sees data fetched from it.
 * The logo files come from Rithmic's developer kit and go in public/brand/rithmic/ (see the README there). Until a file
 * is there, its name is shown as text in its place.
 */
export const RITHMIC_LOGOS = [
  { src: '/brand/rithmic/trading-platform-by-rithmic.png', alt: 'Trading Platform by Rithmic' },
  { src: '/brand/rithmic/powered-by-omne.png', alt: 'Powered by OMNE' },
] as const;

export function rithmicNotices(year = new Date().getFullYear()): string[] {
  return [
    `The R | Protocol API™ software is Copyright © ${year} by Rithmic, LLC. All rights reserved.`,
    'Trading Platform by Rithmic™ is a trademark of Rithmic, LLC. All rights reserved.',
    `The OMNE™ software is Copyright © ${year} by Omnesys, LLC and Omnesys Technologies, Inc. All rights reserved.`,
    'The Powered by OMNE artwork is a trademark of Omnesys, LLC and Omnesys Technologies, Inc. All rights reserved.',
  ];
}

function Logo({ src, alt }: { src: string; alt: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return <span className="inline-flex h-8 items-center rounded border border-border px-2 text-xs font-medium text-foreground-soft">{alt}</span>;
  }
  return <img src={src} alt={alt} className="h-8 w-auto" loading="lazy" onError={() => setMissing(true)} />;
}

export function RithmicBranding({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-2 border-t border-border pt-3', className)} data-testid="rithmic-branding">
      <div className="flex flex-wrap items-center gap-3">
        {RITHMIC_LOGOS.map((l) => (
          <Logo key={l.src} {...l} />
        ))}
      </div>
      <ul className="space-y-0.5 text-2xs leading-snug text-muted-foreground">
        {rithmicNotices().map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </div>
  );
}
