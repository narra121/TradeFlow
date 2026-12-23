import { ContentPageShell } from '@/components/content/ContentPageShell';
import { A, Callout, Crumbs, Disclaimer, Faq, H2, OL, P, ShortAnswer, SignupCta, Sources, Table, UL } from '@/content/components/ArticleParts';
import { RBI_SOURCES, RbiAlertNote } from '@/content/components/RbiAlertNote';
import { TRIAL_DAYS } from '@/content/product-facts';
import { getSeoPage } from '@/content/seo-pages';
import { SYNC_API_HOST, SYNC_STATUSES, SYNC_VERSION, getSyncPlatform, type SyncPlatform } from '@/content/sync-platforms';
import { seoPageSchema } from '@/config/seo';
import { ConnectionsLink, DownloadLink } from './SyncParts';

const FOREX: SyncPlatform['id'][] = ['mt5', 'mt4', 'ctrader'];

export function SyncGuidePage({ id }: { id: SyncPlatform['id'] }) {
  const s = getSyncPlatform(id);
  const page = getSeoPage(s.path);
  const forex = FOREX.includes(id);
  const sources = [...s.sources, ...(forex ? RBI_SOURCES : [])];

  return (
    <ContentPageShell title={page.title} description={page.description} path={page.path} jsonLd={seoPageSchema(page, [], s.faq)}>
      {page.parent && <Crumbs parent={page.parent} current={page.label} />}
      <h1 className="mb-4 text-[32px] font-semibold leading-tight text-foreground sm:text-[40px]">{s.h1}</h1>
      <ShortAnswer>{s.shortAnswer}</ShortAnswer>

      <H2>What it does</H2>
      <P>
        The {s.name} {s.kind} reads {s.reads} and sends each closed trade to your TradeQut journal, about once a minute. It reads and nothing else: it
        places, changes and closes no orders, and TradeQut never asks for your {s.short} login. Sending the same trade twice is safe, because TradeQut
        recognises a trade it already has and skips it. A trade you deleted stays deleted.
      </P>
      <P>
        Sync is a Pro feature, and the {TRIAL_DAYS}-day free trial includes it. The download is free. Version {SYNC_VERSION}.
      </P>

      <H2>Download</H2>
      <Table
        caption={`${s.name} sync downloads`}
        head={['File', 'What it is']}
        rows={s.downloads.map((d) => [<DownloadLink key={d.file} file={d.file} />, d.what])}
      />

      <H2>Set up</H2>
      <OL>
        <li>
          Make a key. In TradeQut open <ConnectionsLink />, go to API keys, name it (for example &ldquo;{s.short} laptop&rdquo;) and press Generate. Copy the
          key now; it is shown once. You can have up to 10 keys.
        </li>
        {s.installSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
        {s.runSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
        <li>
          Within about a minute the account appears in <ConnectionsLink /> as Detected. Choose a TradeQut account for it, an existing one or a new
          one, and how much history to bring in: all, the last 30 days, from your last imported trade, or from a date. Then press Connect.
        </li>
        <li>From then on closed trades arrive on their own. Connections shows the last sync time and how many trades were created and skipped as duplicates.</li>
      </OL>
      <Callout title="Nothing is saved until you press Connect">
        The first time the add-on runs it only tells TradeQut that the account exists. It sends no trades until you connect the account, and you can press
        Ignore if you do not want it in the journal.
      </Callout>

      <H2>What to know before you install</H2>
      <UL>
        {s.limits.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </UL>
      {id === 'quantower' && (
        <P>
          For trades from before you connected Quantower, import the Trades export (futures) or, for Zerodha, Dhan and Angel One connections, your broker’s tradebook file; the <A to="/guide#import">import guide</A> has the steps.
        </P>
      )}
      <P>
        The add-on sends the trades themselves (symbol, direction, size, times, prices, stop and target where the platform has them, and the costs and
        profit it reports), plus your broker’s server name and account number so TradeQut can tell your accounts apart. It never sends a password.
      </P>
      <Callout title="Using a prop firm account?">
        Check your firm’s rules on EAs and third-party tools before you attach anything to its account. TradeQut Sync is read-only and its code can be read,
        but the firm decides what its rules allow. Importing a history file needs nothing installed on the account.
      </Callout>

      <H2>What the add-on shows</H2>
      <P>The add-on reports one of these states. The wording on screen may differ slightly by platform.</P>
      <UL>
        {SYNC_STATUSES.map(([says, means, todo]) => (
          <li key={says}>
            <strong>{says}.</strong> {means} {todo}
          </li>
        ))}
      </UL>

      <H2>If something goes wrong</H2>
      <UL>
        {s.troubleshooting.map(([problem, check]) => (
          <li key={problem}>
            <strong>{problem}.</strong> {check}
          </li>
        ))}
      </UL>
      {forex && <RbiAlertNote listed={id === 'ctrader' ? [] : ['MetaTrader']} />}

      <H2>Without the add-on</H2>
      <P>
        The add-on reads closed trades only. Open positions, pending orders and balance operations are not sent. For years of old history, or if you
        would rather not install anything, import a file instead: see <A to="/guide#import">importing trades</A> in the guide, or{' '}
        <A to="/import-trades-from-screenshot">import screenshots of the trade list</A>. A trade that is already saved is skipped, and one that only looks like a saved trade starts unticked as a Possible duplicate, so you can use both.
        The <A to="/sync">TradeQut Sync page</A> lists the other platforms with an add-on. The add-ons call {SYNC_API_HOST}.
      </P>

      <Faq items={s.faq} />
      <Sources items={sources} />
      <Disclaimer>
        TradeQut is not affiliated with {s.name} or any broker. Menu names change between versions and brokers; the platform’s own help is the reference.
        TradeQut is a journaling and analytics tool, not an investment adviser, and nothing here is a recommendation to buy or sell any currency or
        security.
      </Disclaimer>
      <SignupCta />
    </ContentPageShell>
  );
}
