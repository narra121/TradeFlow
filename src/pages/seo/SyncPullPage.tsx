import { ContentPageShell } from '@/components/content/ContentPageShell';
import { A, Callout, Crumbs, Disclaimer, Faq, H2, OL, P, ShortAnswer, SignupCta, Sources, UL } from '@/content/components/ArticleParts';
import { RBI_SOURCES, RbiAlertNote } from '@/content/components/RbiAlertNote';
import { TRIAL_DAYS } from '@/content/product-facts';
import { getSeoPage } from '@/content/seo-pages';
import { getPullPlatform, type PullPlatform } from '@/content/sync-platforms';
import { seoPageSchema } from '@/config/seo';
import { ConnectionsLink } from './SyncParts';

export function SyncPullPage({ id }: { id: PullPlatform['id'] }) {
  const s = getPullPlatform(id);
  const page = getSeoPage(s.path);
  const forex = id === 'oanda';

  return (
    <ContentPageShell title={page.title} description={page.description} path={page.path} jsonLd={seoPageSchema(page, [], s.faq)}>
      {page.parent && <Crumbs parent={page.parent} current={page.label} />}
      <h1 className="mb-4 text-[32px] font-semibold leading-tight text-foreground sm:text-[40px]">{s.h1}</h1>
      <ShortAnswer>{s.shortAnswer}</ShortAnswer>

      <H2>What it fetches</H2>
      <P>{s.fetches}</P>
      <P>
        Fetching the same trade twice is safe, because TradeQut recognises a trade it already has and skips it. A trade you deleted stays deleted. Sync is
        a Pro feature and the {TRIAL_DAYS}-day free trial includes it; you can connect on any plan, and the fetching starts once you are on Pro or the
        trial.
      </P>

      <H2>Get your token from {s.name}</H2>
      <OL>
        {s.tokenSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </OL>

      <H2>Connect it in TradeQut</H2>
      <OL>
        <li>
          Open <ConnectionsLink />, press Connect a broker account and pick {s.name}.
        </li>
        <li>Paste {s.paste}.</li>
        <li>
          Choose a TradeQut account, an existing one or a new one, and how much history to bring in: all, the last 30 days, from your last imported trade,
          or from a date.
        </li>
        <li>
          Press Connect. TradeQut checks the token with {s.name} before it saves it, so a saved connection is one whose token works. The first fetch starts
          within 15 minutes, and a long history takes several rounds.
        </li>
      </OL>
      <Callout title="What happens to the token">
        It is stored encrypted and is never shown again. Pressing Disconnect deletes it and stops the fetching; the trades already saved stay. Disconnect
        also works after a trial or Pro plan ends, so a stored token can always be removed. To use {s.name} again, connect with a token again.
      </Callout>

      <H2>When it runs</H2>
      <P>{s.cadence}</P>
      <P>
        Without Pro or the trial the connection shows Sync paused: TradeQut Pro needed, and TradeQut checks again every hour. If a fetch fails for another
        reason, the connection stays scheduled and tries again after 15 minutes, then waits longer each time, up to 4 hours, and shows a short message.
      </P>

      <H2>Needs review</H2>
      <P>
        A trade that cannot be saved safely waits in Needs review in <ConnectionsLink /> instead of being saved: a closing fill with no opening fill on
        record, or a trade that looks like one you already have from another source. You keep or discard it. A trade that only looks like a saved one in a file
        import is different: it shows unticked as Possible duplicate in the import preview.
      </P>

      <H2>What to know</H2>
      <UL>
        {s.limits.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </UL>

      <H2>If something goes wrong</H2>
      <UL>
        <li>
          <strong>The broker refused the saved token.</strong> The connection shows Paste a new token, and the fetching stops until you paste one in{' '}
          <ConnectionsLink />. Nothing already saved is lost.
        </li>
        <li>
          <strong>{s.name} did not answer.</strong> Try again in a moment. TradeQut retries by itself.
        </li>
        <li>
          <strong>That TradeQut account already syncs a different broker account.</strong> One TradeQut account follows one broker account. Pick another
          TradeQut account, or a new one.
        </li>
        <li>
          <strong>I disconnected and want it back.</strong> Connect again with a token for the same account. It keeps the connection’s counters.
        </li>
        {s.troubleshooting.map(([problem, check]) => (
          <li key={problem}>
            <strong>{problem}.</strong> {check}
          </li>
        ))}
      </UL>
      {forex && <RbiAlertNote />}

      <H2>Without sync</H2>
      <P>
        You can also import a file or screenshots: see <A to="/guide#import">importing trades</A> in the guide, or{' '}
        <A to="/import-trades-from-screenshot">import screenshots of the trade list</A>.{id === 'dhan' && (
          <>
            {' '}
            The <A to="/dhan-trading-journal">Dhan guide</A> covers the Global Transaction Report.
          </>
        )}{' '}
        The <A to="/sync">TradeQut Sync page</A> lists every platform that syncs.
      </P>

      <Faq items={s.faq} />
      {forex && <Sources items={RBI_SOURCES} />}
      <Disclaimer>
        TradeQut is not affiliated with {s.name} or any broker. Menu names change; the broker’s own help is the reference. TradeQut is a journaling and
        analytics tool, not an investment adviser, and nothing here is a recommendation to buy or sell any currency or security.
      </Disclaimer>
      <SignupCta />
    </ContentPageShell>
  );
}
