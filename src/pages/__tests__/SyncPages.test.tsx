import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/test-utils';
import { getPublicRoutes } from '@/content/route-registry';
import { SEO_PAGE_LOADERS } from '@/content/routes';
import { FILE_IMPORT_CARDS, PULL_PLATFORMS, RITHMIC_GUIDE, SYNC_PLATFORMS } from '@/content/sync-platforms';
import { RITHMIC_SESSION_WARNING } from '@/lib/sync/api';

const PATHS = new Set(getPublicRoutes().map((r) => r.path));
const PULL_PATHS = PULL_PLATFORMS.map((p) => p.path);
const ADDON_PATHS = ['/sync', ...SYNC_PLATFORMS.map((p) => p.path)];
const SYNC_PATHS = [...ADDON_PATHS, ...PULL_PATHS, RITHMIC_GUIDE.path];
const ADVICE = [/guaranteed/i, /risk[- ]free/i, /you will (make|earn|profit)/i, /we recommend (buying|selling)/i, /\b(#1|number one|best)\b/i];
// The names the contract gives the downloads (CONTRACT section 8).
const DOWNLOADS = [
  'TradeQutSync-MT5.ex5',
  'TradeQutSync-MT5.mq5',
  'TradeQutSync-MT4.ex4',
  'TradeQutSync-MT4.mq4',
  'TradeQutSync-cTrader.algo',
  'TradeQutSync-cTrader.cs',
  'TradeQutSync-Quantower.zip',
  'TradeQutSync-NinjaTrader8.zip',
];

async function render(path: string) {
  const Page = (await SEO_PAGE_LOADERS[path]()).default;
  return renderWithProviders(<Page />);
}

describe('sync pages', () => {
  it('are registered as indexed public routes', () => {
    for (const path of SYNC_PATHS) {
      const route = getPublicRoutes().find((r) => r.path === path);
      expect(route?.kind, path).toBe('seo');
      expect(route?.inSitemap, path).toBe(true);
    }
  });

  for (const path of SYNC_PATHS) {
    it(`${path}: one h1, an FAQ, no advice, and only links that exist`, async () => {
      const { container, unmount } = await render(path);
      const text = container.textContent ?? '';
      expect(container.querySelectorAll('h1')).toHaveLength(1);
      expect(container.querySelector('#faq')).not.toBeNull();
      expect(text.length).toBeGreaterThan(2500);
      for (const re of ADVICE) expect(text, `${path} ${re}`).not.toMatch(re);
      const internal = [...container.querySelectorAll('article a[href^="/"]')]
        .map((a) => (a.getAttribute('href') ?? '').split('#')[0])
        .filter((h) => !h.startsWith('/app/') && !h.startsWith('/downloads/') && h !== '/import-template.csv');
      for (const href of internal) expect(PATHS.has(href) || href === '/signup', `${path} links to ${href}`).toBe(true);
      unmount();
    });
  }

  it('link every download by its contract name with a plain download link', async () => {
    const found = new Set<string>();
    for (const p of SYNC_PLATFORMS) {
      const { container, unmount } = await render(p.path);
      for (const a of container.querySelectorAll('article a[href^="/downloads/sync/"]')) {
        expect(a.hasAttribute('download')).toBe(true);
        found.add((a.getAttribute('href') ?? '').replace('/downloads/sync/', ''));
      }
      unmount();
    }
    expect([...found].sort()).toEqual([...DOWNLOADS].sort());
  });

  it('send the user to Settings → Connections and name the WebRequest address on both MetaTrader pages', async () => {
    for (const path of ['/sync/mt5', '/sync/mt4']) {
      const { container, unmount } = await render(path);
      expect(container.querySelector('article a[href="/app/settings/connections"]')).not.toBeNull();
      expect(container.textContent).toContain('https://api.tradequt.com');
      expect(container.textContent).toMatch(/4014|4060/);
      unmount();
    }
  });

  it('carry the RBI note on MetaTrader and cTrader pages, never name India-targeted forex, and keep the prop note generic', async () => {
    for (const path of ['/sync', '/sync/mt5', '/sync/mt4', '/sync/ctrader']) {
      const { container, unmount } = await render(path);
      expect(container.querySelector('[data-shared-note="rbi-alert-list"]'), path).not.toBeNull();
      unmount();
    }
    for (const path of SYNC_PATHS) {
      const { container, unmount } = await render(path);
      const text = container.querySelector('article')?.textContent ?? '';
      if (ADDON_PATHS.includes(path)) expect(text, path).toMatch(/check your firm’s rules on EAs/i);
      expect(text, path).not.toMatch(/FTMO|FundedNext|FundingPips|The5ers|Alpha Capital/);
      // Indian brokers appear only where Quantower's history limit names them, and where Dhan syncs by token.
      if (!['/sync/quantower', '/sync', '/sync/dhan'].includes(path)) expect(text, path).not.toMatch(/Zerodha|Dhan\b/);
      unmount();
    }
  });

  it('give each platform without an add-on an Import a file card', async () => {
    expect(FILE_IMPORT_CARDS.map((c) => c.name)).toEqual(['MotiveWave', 'DeepCharts', 'TradingView', 'Match-Trader', 'DXtrade', 'TradeLocker']);
    const { container } = await render('/sync');
    for (const c of FILE_IMPORT_CARDS) expect(container.querySelector(`section[aria-label="${c.name}: import a file"]`), c.name).not.toBeNull();
  });

  it('name the file each platform imports for older trades', async () => {
    const want: Record<string, RegExp> = {
      '/sync/ninjatrader': /Executions/,
      '/sync/ctrader': /account statement/i,
      '/sync/quantower': /Trades panel/,
      '/sync': /paper trading Order history/,
    };
    for (const [path, re] of Object.entries(want)) {
      const { container, unmount } = await render(path);
      expect(container.querySelector('article')?.textContent ?? '', path).toMatch(re);
      unmount();
    }
  });

  it('describe each token connection with its cadence, the token handling and Needs review', async () => {
    const want: Record<string, RegExp[]> = {
      '/sync/dhan': [/15:45 IST/, /client ID/, /Global Transaction Report/, /Zerodha, Upstox, Angel One and Groww/],
      '/sync/ibkr': [/Flex Query/, /Execution/, /09:30 UTC/, /midnight IST/],
      '/sync/oanda': [/practice/, /every 15 minutes/i, /100,000/],
    };
    for (const path of PULL_PATHS) {
      const { container, unmount } = await render(path);
      const text = container.querySelector('article')?.textContent ?? '';
      for (const re of want[path]) expect(text, `${path} ${re}`).toMatch(re);
      for (const re of [/stored encrypted/, /never shown again/, /Disconnect/, /Needs review/, /Possible duplicate/, /Pro or the free trial/]) expect(text, `${path} ${re}`).toMatch(re);
      expect(container.querySelector('article a[href="/app/settings/connections"]'), path).not.toBeNull();
      expect(container.querySelector('[data-shared-note="rbi-alert-list"]') !== null, path).toBe(path === '/sync/oanda');
      unmount();
    }
  });

  it('describe Rithmic sync as coming soon, with the warning, the prop-firm systems, API access and the file fallback, and no live connect link', async () => {
    expect(RITHMIC_GUIDE.comingSoon).toBe(true);
    const { container, unmount } = await render('/sync/rithmic');
    const text = container.querySelector('article')?.textContent ?? '';
    expect(text).toMatch(/Coming soon/);
    expect(text).toContain(RITHMIC_SESSION_WARNING);
    for (const re of [/MotiveWave/, /Quantower/, /NinjaTrader/, /R\|Trader Pro/, /Apex/, /Bulenox/, /LucidTrading/, /enable[ds]? (R\|Protocol )?API access/i, /AES-256-GCM/, /Disconnect/, /import a file/i, /one source for each Rithmic account/i]) expect(text, `${re}`).toMatch(re);
    expect(container.querySelector('article a[href="/app/settings/connections"]')).toBeNull();
    expect(container.querySelector('article a[href="/guide#import"]')).not.toBeNull();
    expect(text).toMatch(/The R \| Protocol API™ software is Copyright © \d{4} by Rithmic, LLC/);
    expect(text).toContain('Trading Platform by Rithmic™ is a trademark of Rithmic, LLC.');
    expect(text).toMatch(/The OMNE™ software is Copyright © \d{4} by Omnesys, LLC and Omnesys Technologies, Inc\./);
    unmount();
  });

  it('list Rithmic as coming soon on the index and in the platform data', async () => {
    const index = await render('/sync');
    const text = index.container.querySelector('article')?.textContent ?? '';
    expect(text).toMatch(/Connect with a Rithmic login \(coming soon\)/);
    expect(index.container.querySelector('article a[href="/sync/rithmic"]')).not.toBeNull();
    expect(text).toMatch(/Rithmic, coming soon, is the exception/);
    index.unmount();
  });

  it('list the token brokers on the index and link the Dhan sync guide from the Dhan broker page', async () => {
    const index = await render('/sync');
    for (const p of PULL_PLATFORMS) expect(index.container.querySelector(`article a[href="${p.path}"]`), p.path).not.toBeNull();
    index.unmount();
    const dhan = await render('/dhan-trading-journal');
    expect(dhan.container.querySelector('article a[href="/sync/dhan"]')).not.toBeNull();
    dhan.unmount();
  });
});
