import { ContentPageShell } from '@/components/content/ContentPageShell';
import { A, Callout, Disclaimer, Faq, H2, OL, P, ShortAnswer, SignupCta, Sources, Table, UL } from '@/content/components/ArticleParts';
import { RBI_SOURCES, RbiAlertNote } from '@/content/components/RbiAlertNote';
import { TRIAL_DAYS, type FaqItem } from '@/content/product-facts';
import { getSeoPage } from '@/content/seo-pages';
import { FILE_IMPORT_CARDS, SYNC_PLATFORMS, SYNC_VERSION } from '@/content/sync-platforms';
import { seoPageSchema } from '@/config/seo';
import { ConnectionsLink } from './SyncParts';

const PATH = '/sync';

const FAQ: FaqItem[] = [
  {
    question: 'What is TradeQut Sync?',
    answer:
      'Small free add-ons for MetaTrader 5, MetaTrader 4, cTrader, Quantower and NinjaTrader 8 that send your closed trades to your TradeQut journal about once a minute. They run inside your own platform, read your history and place no orders.',
  },
  {
    question: 'Does it cost extra?',
    answer: `The add-ons are free to download. Sync itself is a Pro feature, and the ${TRIAL_DAYS}-day free trial includes it. Without Pro the add-on shows that sync is paused and sends nothing.`,
  },
  {
    question: 'Will I get duplicate trades?',
    answer:
      'No. Every trade has a stable identity (for MetaTrader, the position or ticket number), so sending it again is skipped, and so is a trade you already imported from a MetaTrader report. A trade you deleted stays deleted. If a trade looks like one you already have but came from another source (same symbol, side and size, opened within two minutes), it waits in Needs review for you to keep or discard.',
  },
  {
    question: 'Does TradeQut get my broker password?',
    answer:
      'No. The add-ons never ask for a broker login or an investor password and never send one. You give them a TradeQut API key instead, which can only send trades. You can revoke it any time in Settings → Connections.',
  },
  {
    question: 'What if my platform is not on the list?',
    answer:
      'Import a file or screenshots instead. The cards below cover MotiveWave, DeepCharts, TradingView, Match-Trader, DXtrade and TradeLocker, and the guide covers the brokers with a built-in importer.',
  },
  {
    question: 'Can my phone or a web terminal run it?',
    answer:
      'No. The add-ons run inside the desktop platform and only while it is open and logged in. When it was closed for a while, the next start sends the last seven days, and Settings → Connections can ask for a longer backfill where the platform keeps the history.',
  },
];

const BLURB: Record<string, string> = {
  mt5: 'Expert Advisor. Reads closed positions.',
  mt4: 'Expert Advisor. Reads closed trades; needs All History.',
  ctrader: 'cBot. Runs locally, not in the cloud.',
  quantower: 'Plugin. Sends fills; TradeQut builds the trades.',
  ninjatrader: 'Add-on. Sends live executions; no history.',
};

export default function SyncIndexPage() {
  const page = getSeoPage(PATH);
  return (
    <ContentPageShell title={page.title} description={page.description} path={page.path} jsonLd={seoPageSchema(page, [], FAQ)}>
      <h1 className="mb-4 text-[32px] font-semibold leading-tight text-foreground sm:text-[40px]">TradeQut Sync: closed trades arrive on their own</h1>
      <ShortAnswer>
        Install a small add-on in MetaTrader 5, MetaTrader 4, cTrader, Quantower or NinjaTrader 8, paste an API key from Settings → Connections, and your
        closed trades are sent to TradeQut about once a minute. The add-on only reads, never places an order, and never sees your broker password.
        Platforms without an add-on import a file instead.
      </ShortAnswer>

      <H2>How it works</H2>
      <OL>
        <li>
          In <ConnectionsLink /> generate an API key. It is shown once; copy it.
        </li>
        <li>Download the add-on for your platform from its guide below, install it and paste the key into it.</li>
        <li>The account appears in Connections as Detected. You pick the TradeQut account and how much history to bring in, then press Connect.</li>
        <li>Closed trades arrive from then on. Nothing is saved twice, and a trade you deleted does not come back.</li>
      </OL>

      <H2>Pick your platform</H2>
      <Table
        caption="Platforms with a TradeQut Sync add-on"
        head={['Platform', 'Add-on', 'Guide']}
        rows={SYNC_PLATFORMS.map((p) => [p.name, BLURB[p.id], <A key={p.id} to={p.path}>{`${p.short} sync guide`}</A>])}
      />
      <P>
        Sync is a Pro feature and the {TRIAL_DAYS}-day free trial includes it. The downloads are free. Version {SYNC_VERSION}.
      </P>

      <H2>What it sends and what it does not</H2>
      <UL>
        <li>
          <strong>Sent:</strong> each closed trade with its symbol, direction, size, times, prices, stop and target where the platform has them, and the costs
          and profit it reports, plus your broker’s server name and account number so accounts can be told apart.
        </li>
        <li>
          <strong>Not sent:</strong> passwords, open positions, pending orders, balance operations. The add-ons contain no code that places or changes an
          order.
        </li>
        <li>
          <strong>Your key:</strong> it can only send trades. Up to 10 keys can be active, and revoking one stops it at once.
        </li>
      </UL>
      <Callout title="Using a prop firm account?">
        Check your firm’s rules on EAs and third-party tools before you attach anything to its account. The add-ons are read-only and their code can be
        read, but the firm decides what its rules allow. Importing a history file needs nothing installed.
      </Callout>

      <H2>Import a file instead</H2>
      <P>
        These platforms have no add-on. Their trades come in through a file or screenshots, and nothing is installed. TradingView has its own importer for the paper trading Order history; the others use the generic CSV. The steps for each are below, and
        the <A to="/guide#import">import guide</A> covers matching the columns. The <a href="/import-template.csv" download className="text-primary underline underline-offset-4 hover:text-primary/80">CSV template</a> shows the columns TradeQut
        reads, and <A to="/import-trades-from-screenshot">screenshot import</A> works when there is no export at all.
      </P>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {FILE_IMPORT_CARDS.map((c) => (
          <section key={c.name} aria-label={`${c.name}: import a file`} className="rounded-lg border border-border/60 bg-card/60 p-4">
            <h3 className="mb-2 text-base font-semibold text-foreground">{c.name}: import a file</h3>
            <p className="mb-2 text-sm text-muted-foreground leading-relaxed">{c.why}</p>
            <ol className="mb-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground leading-relaxed">
              {c.steps.map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ol>
            <p className="text-xs text-muted-foreground leading-relaxed">{c.basis}</p>
          </section>
        ))}
      </div>
      <RbiAlertNote listed={['MetaTrader']} />

      <Faq items={FAQ} />
      <Sources items={RBI_SOURCES} />
      <Disclaimer>
        TradeQut is not affiliated with MetaQuotes, Spotware, Quantower, NinjaTrader or any broker or platform named here. TradeQut is a journaling and
        analytics tool, not an investment adviser, and nothing here is a recommendation to buy or sell any currency or security.
      </Disclaimer>
      <SignupCta />
    </ContentPageShell>
  );
}
