import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { TRIAL_DAYS, type FaqItem } from '../product-facts';
import { ScrollRegion } from '@/components/content/ScrollRegion';

/** Building blocks for articles and SEO pages; class names match the existing article styling. */

/** Visible trail for a page that sits under a hub; mirrors the BreadcrumbList in its JSON-LD. */
export function Crumbs({ parent, current }: { parent: { path: string; label: string }; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <li>
          <Link to={parent.path} className="inline-flex min-h-6 max-md:min-h-11 items-center hover:text-foreground">
            {parent.label}
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li className="font-medium text-foreground">{current}</li>
      </ol>
    </nav>
  );
}

export function RelatedLinks({ links }: { links: { to: string; label: string }[] }) {
  if (links.length === 0) return null;
  return (
    <section aria-labelledby="related-links" className="mt-10">
      <h2 id="related-links" className="text-base font-semibold text-foreground mb-3">
        Related tools and pages
      </h2>
      <UL>
        {links.map((l) => (
          <li key={l.to}>
            <A to={l.to}>{l.label}</A>
          </li>
        ))}
      </UL>
    </section>
  );
}

export function ShortAnswer({ children }: { children: ReactNode }) {
  return (
    <aside aria-label="Short answer" className="rounded-lg border border-primary/30 bg-primary/5 p-5 mb-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Short answer</p>
      <div className="text-foreground leading-relaxed">{children}</div>
    </aside>
  );
}

export function ScenarioNote({ children }: { children: ReactNode }) {
  return (
    <aside role="note" className="mb-8 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm text-foreground">
      {children}
    </aside>
  );
}

export function H2({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-2xl font-semibold text-foreground mt-10 mb-4 scroll-mt-24">
      {children}
    </h2>
  );
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="text-base font-semibold text-foreground mt-6 mb-3">{children}</h3>;
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground leading-relaxed mb-4">{children}</p>;
}

export function UL({ children }: { children: ReactNode }) {
  return <ul className="list-disc pl-6 space-y-2 text-muted-foreground leading-relaxed mb-4">{children}</ul>;
}

export function OL({ children }: { children: ReactNode }) {
  return <ol className="list-decimal pl-6 space-y-2 text-muted-foreground leading-relaxed mb-4">{children}</ol>;
}

export function A({ to, children }: { to: string; children: ReactNode }) {
  if (/^https?:\/\//.test(to)) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 hover:text-primary/80">
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className="text-primary underline underline-offset-4 hover:text-primary/80">
      {children}
    </Link>
  );
}

export function Table({ head, rows, caption }: { head: ReactNode[]; rows: ReactNode[][]; caption?: string }) {
  return (
    <div className="mb-6 overflow-hidden rounded-lg border border-border/60">
      {/* The visible caption sits outside the scrolling box so a wide table never cuts it; the table keeps its name. */}
      {caption && (
        <p aria-hidden="true" className="text-left text-xs text-muted-foreground px-3 py-2">
          {caption}
        </p>
      )}
      <ScrollRegion label={caption ?? `Table: ${head.filter((h) => typeof h === 'string').join(', ')}`}>
      <table className="w-full text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-muted/40">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="text-left font-semibold text-foreground px-3 py-2 align-bottom">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border/50">
              {r.map((c, j) => (
                <td key={j} className="px-3 py-2 align-top text-muted-foreground">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </ScrollRegion>
    </div>
  );
}

/** A screenshot taken from the product, with its size so the page does not shift while it loads. */
export function Screenshot({ src, alt, width, height, caption }: { src: string; alt: string; width: number; height: number; caption: ReactNode }) {
  return (
    <figure className="mb-6">
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className="h-auto w-full rounded-lg border border-border/60" />
      <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card/60 p-4 mb-6">
      <p className="font-semibold text-foreground mb-1">{title}</p>
      <div className="text-sm text-muted-foreground leading-relaxed">{children}</div>
    </div>
  );
}

export function Faq({ items }: { items: FaqItem[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="faq" className="mt-10">
      <H2 id="faq">Frequently asked questions</H2>
      <div className="space-y-5">
        {items.map((f) => (
          <div key={f.question}>
            <h3 className="font-semibold text-foreground mb-1">{f.question}</h3>
            <p className="text-muted-foreground leading-relaxed">{f.answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export interface Source {
  label: string;
  url: string;
  /** YYYY-MM-DD the source was checked. */
  checked: string;
}

export function Sources({ items }: { items: Source[] }) {
  return (
    <section aria-labelledby="sources" className="mt-10">
      <h2 id="sources" className="text-base font-semibold text-foreground mb-3">
        Sources
      </h2>
      <ol className="list-decimal pl-6 space-y-1 text-sm text-muted-foreground">
        {items.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              {s.label}
            </a>{' '}
            <span className="text-xs">(checked {s.checked})</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Disclaimer({ children }: { children?: ReactNode }) {
  return (
    <p className="mt-10 text-xs text-muted-foreground border-t border-border/50 pt-4 leading-relaxed">
      {children ??
        'Educational content only. TradeQut is a journaling and analytics tool, not an investment adviser or research analyst in any country (in India, not a SEBI-registered investment adviser), and nothing here is a recommendation to buy or sell any currency or security. Rates, rules and prices change; check the linked primary sources before relying on a number.'}
    </p>
  );
}

export function SignupCta({ text = 'Start free' }: { text?: string }) {
  return (
    <div className="signed-out-only mt-10 rounded-lg border border-primary/30 bg-primary/5 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <p className="text-foreground">
        Import your MetaTrader or broker file and see net P&amp;L after charges and what each broken rule cost. {TRIAL_DAYS}-day free trial with every Pro
        feature, no card.
      </p>
      <Link
        to="/signup"
        className="inline-flex h-10 max-md:h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        {text}
      </Link>
    </div>
  );
}
