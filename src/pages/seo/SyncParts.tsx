import type { ReactNode } from 'react';
import { CONNECTIONS_PATH, SYNC_DOWNLOAD_DIR } from '@/content/sync-platforms';

const LINK = 'text-primary underline underline-offset-4 hover:text-primary/80';

/** A file in public/downloads/sync; a router link would send the browser to the not-found page. */
export function DownloadLink({ file }: { file: string }) {
  return (
    <a href={`${SYNC_DOWNLOAD_DIR}/${file}`} download className={LINK}>
      {file}
    </a>
  );
}

/** Settings → Connections lives in the app, outside the public router, so it is a plain link. */
export function ConnectionsLink({ children = 'Settings → Connections' }: { children?: ReactNode }) {
  return (
    <a href={CONNECTIONS_PATH} className={LINK}>
      {children}
    </a>
  );
}
