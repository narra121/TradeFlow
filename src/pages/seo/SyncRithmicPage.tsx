import { ContentPageShell } from '@/components/content/ContentPageShell';
import { A, Callout, Crumbs, Disclaimer, Faq, H2, OL, P, ShortAnswer, SignupCta, UL } from '@/content/components/ArticleParts';
import { TRIAL_DAYS } from '@/content/product-facts';
import { getSeoPage } from '@/content/seo-pages';
import { RITHMIC_GUIDE as g } from '@/content/sync-platforms';
import { seoPageSchema } from '@/config/seo';
import { RITHMIC_PASSWORD_NOTE, RITHMIC_SESSION_WARNING } from '@/lib/sync/api';
import { RithmicBranding } from '@/components/settings/connections/RithmicBranding';
import { ConnectionsLink } from './SyncParts';

/** Until release there is no Rithmic option in the app, so Settings → Connections is named, not linked. */
const Connections = () => (g.comingSoon ? <>Settings → Connections</> : <ConnectionsLink />);

export default function SyncRithmicPage() {
  const page = getSeoPage(g.path);
  return (
    <ContentPageShell title={page.title} description={page.description} path={page.path} jsonLd={seoPageSchema(page, [], g.faq)}>
      {page.parent && <Crumbs parent={page.parent} current={page.label} />}
      <h1 className="mb-4 text-[32px] font-semibold leading-tight text-foreground sm:text-[40px]">{g.h1}</h1>
      {g.comingSoon && (
        <Callout title="Coming soon">
          Rithmic sync is not live yet, and Settings → Connections has no Rithmic option until it is. This page describes how it works. In the meantime, import a
          file: see the last section.
        </Callout>
      )}
      <ShortAnswer>{g.shortAnswer}</ShortAnswer>

      <H2>What it covers</H2>
      <P>{g.covers}</P>
      <P>
        Fetching the same fill twice is safe, because TradeQut recognises a trade it already has and skips it. A trade you deleted stays deleted. Sync is a Pro
        feature and the {TRIAL_DAYS}-day free trial includes it; you can connect on any plan, and the fetching starts once you are on Pro or the trial.
      </P>

      <H2>What you need</H2>
      <UL>
        {g.needs.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </UL>

      <H2>Connect it in TradeQut</H2>
      <OL>
        <li>
          Open <Connections />, press Connect a broker account and pick Rithmic.
        </li>
        <li>Choose the connect point, then search for your system in the list and select it.</li>
        <li>Enter your username and password. Show lets you check what you typed.</li>
        <li>
          Choose a TradeQut account, an existing one or a new one, and how much history to bring in: all, the last 30 days, from your last imported trade, or
          from a date.
        </li>
        <li>
          Press Connect. TradeQut logs in to Rithmic to check the login before it saves it, so a saved connection is one that works. If the login holds
          several accounts, TradeQut shows the list after you press Connect and you pick one; connect again for the others. The first fetch starts within 15
          minutes.
        </li>
      </OL>

      <Callout title="It can disconnect your trading platform">{RITHMIC_SESSION_WARNING}</Callout>
      <Callout title="What happens to the password">
        {RITHMIC_PASSWORD_NOTE} Disconnect also works after a trial or Pro plan ends, so a stored password can always be removed.
      </Callout>

      <H2>When it runs</H2>
      <P>{g.cadence}</P>
      <P>
        Without Pro or the trial the connection shows Sync paused: TradeQut Pro needed, and TradeQut checks again every hour. If a fetch fails for another
        reason, the connection stays scheduled and tries again after 15 minutes, then waits longer each time, up to 4 hours, and shows a short message. If
        Rithmic refuses the saved password, the connection shows Enter the password again, and the fetching stops until you do in <Connections />.
      </P>

      <H2>Needs review</H2>
      <P>
        A fill that cannot be saved safely waits in Needs review in <Connections /> instead of being saved: a closing fill with no opening fill on
        record, or a trade that looks like one you already have from another source. You keep or discard it.
      </P>

      <H2>What to know</H2>
      <UL>
        {g.limits.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </UL>

      <H2>If something goes wrong</H2>
      <UL>
        {g.troubleshooting.map(([problem, check]) => (
          <li key={problem}>
            <strong>{problem}.</strong> {check}
          </li>
        ))}
        <li>
          <strong>Rithmic did not answer.</strong> Try again in a moment. TradeQut retries by itself.
        </li>
      </UL>

      <H2>Without sync</H2>
      <P>
        You can also import a file or screenshots: see <A to="/guide#import">importing trades</A> in the guide, or{' '}
        <A to="/import-trades-from-screenshot">import screenshots of the trade list</A>. The <A to="/sync">TradeQut Sync page</A> has the export steps for
        MotiveWave and lists every platform that syncs; the <A to="/sync/quantower">Quantower</A> and <A to="/sync/ninjatrader">NinjaTrader</A> guides cover their exports.
      </P>

      <Faq items={g.faq} />
      <Disclaimer>
        TradeQut is not affiliated with Rithmic, MotiveWave, Quantower, NinjaTrader or any broker or prop firm named here. Menu names change; your
        broker’s or prop firm’s own help is the reference. TradeQut is a journaling and analytics tool, not an investment adviser, and nothing here is a
        recommendation to buy or sell any contract.
      </Disclaimer>
      <RithmicBranding className="my-6" />
      <SignupCta />
    </ContentPageShell>
  );
}
