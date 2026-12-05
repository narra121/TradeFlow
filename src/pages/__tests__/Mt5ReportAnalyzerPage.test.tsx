import { describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';
import { fireEvent } from '@testing-library/react';
import { renderWithProviders, screen, waitFor, within } from '@/test/test-utils';
import { getPublicRoutes } from '@/content/route-registry';
import { TRIAL_DAYS } from '@/content/product-facts';
import { fixtureFile, mt5Report, textFile } from '@/lib/import-preview/__tests__/fixtures';
import { Mt5ReportAnalyzerPage } from '../resources/Mt5ReportAnalyzerPage';

const PATHS = new Set(getPublicRoutes().map((r) => r.path));
const ADVICE = [/guaranteed/i, /risk[- ]free/i, /you will (make|earn|profit)/i, /\b(best|#1|number one|top[- ]rated)\b/i];
const fileInput = () => screen.getByLabelText(/Drop your MT4 or MT5 report here, or choose a file/);
const resultPanel = () => screen.getByRole('heading', { level: 2, name: 'Result' }).parentElement!;

describe('MT4 and MT5 trade history analyzer page', () => {
  it('is an indexable page before any file is chosen: one h1, the short answer, export steps, metric links, FAQ and sources', async () => {
    const { container } = renderWithProviders(<Mt5ReportAnalyzerPage />);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'MT4 and MT5 trade history analyzer' })).toBeInTheDocument();
    const text = container.textContent ?? '';
    for (const re of ADVICE) expect(text, String(re)).not.toMatch(re);

    const answer = screen.getByLabelText('Short answer').querySelector('div')!.textContent!.trim().split(/\s+/).length;
    expect(answer).toBeGreaterThanOrEqual(40);
    expect(answer).toBeLessThanOrEqual(80);

    const internal = [...container.querySelectorAll('article a[href^="/"]')].map((a) => a.getAttribute('href')!.split(/[?#]/)[0]);
    for (const href of internal) expect(PATHS.has(href), `links to ${href}`).toBe(true);
    for (const href of ['/glossary/win-rate', '/glossary/profit-factor', '/glossary/expectancy', '/glossary/maximum-drawdown', '/mt5-trading-journal', '/mt4-trading-journal', '/resources/forex-market-hours']) {
      expect(container.querySelector(`a[href="${href}"]`), href).not.toBeNull();
    }
    expect(text).toContain('Right-click again, choose Report');
    expect(text).toContain('Save as Detailed Report');
    expect(screen.getByRole('heading', { name: 'Sources' }).closest('section')!.querySelectorAll('a[href^="https://www.metatrader"]')).toHaveLength(2);

    const questions = [...container.querySelector('#faq')!.closest('section')!.querySelectorAll('h3')].map((h) => h.textContent ?? '');
    expect(questions.length).toBeGreaterThanOrEqual(4);
    expect(questions.length).toBeLessThanOrEqual(6);
    let graph: { '@type': string; mainEntity?: { name: string }[]; url?: string }[] = [];
    await waitFor(() => {
      const script = document.querySelector('script[type="application/ld+json"]');
      expect(script).not.toBeNull();
      graph = JSON.parse(script!.textContent!)['@graph'];
    });
    expect(graph.find((n) => n['@type'] === 'FAQPage')!.mainEntity!.map((e) => e.name)).toEqual(questions);
    expect(graph.find((n) => n['@type'] === 'WebApplication')!.url).toBe('https://tradequt.com/resources/mt5-report-analyzer');
    await waitFor(() => expect(document.title).toBe('MT5 Trade History Analyzer: Free Report Stats | TradeQut'));
    expect(document.title.length).toBeLessThanOrEqual(60);
    expect(document.querySelector('meta[name="description"]')!.getAttribute('content')!.length).toBeLessThanOrEqual(160);
  });

  it('offers a labelled file input for HTML and XLSX reports and shows no results or journal offer yet', () => {
    const { container } = renderWithProviders(<Mt5ReportAnalyzerPage />);
    expect(fileInput()).toHaveAttribute('type', 'file');
    expect(fileInput()).toHaveAttribute('accept', '.htm,.html,.xlsx');
    expect(resultPanel().textContent).toContain('Choose a report, or try the sample');
    expect(screen.queryByRole('table', { name: /By symbol/ })).toBeNull();
    expect(container.querySelector('a[href="/signup?ref=mt5-analyzer"]')).toBeNull();
    expect(container.querySelector('article a[href="/signup"]')!.textContent).toBe('Start free');
  });

  it('the sample button shows results that say they are sample data, then the offer to import the file', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<Mt5ReportAnalyzerPage />);
    await user.click(screen.getByRole('button', { name: 'Try with sample data' }));

    const panel = resultPanel();
    expect(within(panel).getByRole('note').textContent).toMatch(/^Sample data: invented trades/);
    expect(panel.textContent).toContain('MetaTrader 5 report, 5 Oct 2026 to 23 Oct 2026. Amounts are in USD.');
    expect(panel.textContent).toContain('+$333.90');
    const stat = (label: string) => within(panel).getByText(label).nextElementSibling!.textContent;
    expect(stat('Closed trades')).toBe('32');
    expect(panel.textContent).toContain('16 won, 15 lost, 1 at 0');
    expect(stat('Win rate')).toBe('50.0%');
    expect(stat('Profit factor')).toBe('1.51');
    expect(stat('Expectancy per trade')).toBe('+$10.43');
    expect(stat('Average win')).toBe('$61.59');
    expect(stat('Average loss')).toBe('−$43.44');
    expect(stat('Largest win')).toBe('$134.20');
    expect(stat('Largest loss')).toBe('−$72.40');
    expect(stat('Max drawdown')).toBe('$156.40');

    expect(screen.getByRole('heading', { level: 2, name: 'Results by symbol, weekday and hour (sample data)' })).toBeInTheDocument();
    const symbols = screen.getByRole('table', { name: 'By symbol, most traded first' });
    expect(within(symbols).getAllByRole('row')[1].textContent).toBe('EURUSD1163.6%+$212.803.45');
    expect(within(screen.getByRole('table', { name: /By weekday/ })).getAllByRole('row')).toHaveLength(6);
    expect(screen.getByRole('table', { name: /By hour .*\(server time\)/ })).toBeInTheDocument();
    expect(screen.getByText(/on the report's server clock, not your local time/)).toBeInTheDocument();

    const cta = container.querySelector('a[href="/signup?ref=mt5-analyzer"]')!;
    expect(cta.parentElement!.textContent).toContain('the same file imports into TradeQut as a journal');
    expect(cta.parentElement!.textContent).toContain(`${TRIAL_DAYS}-day free trial with every Pro feature, no card.`);
    expect(cta).toHaveClass('max-md:h-11');
    expect(container.querySelectorAll('h1')).toHaveLength(1);
  });

  it('reads a chosen MT4 report and an MT5 XLSX dropped on the zone', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<Mt5ReportAnalyzerPage />);
    await user.upload(fileInput(), fixtureFile('mt4.html'));
    await waitFor(() => expect(resultPanel().textContent).toContain('MetaTrader 4 report, 7 Apr 2026 to 8 Apr 2026. Amounts are in USD.'));
    expect(resultPanel().textContent).toContain('+$41.78');
    expect(resultPanel().textContent).toContain('2 won, 1 lost');
    expect(within(resultPanel()).queryByRole('note')).toBeNull();
    expect(within(screen.getByRole('table', { name: /By hour/ })).getAllByRole('row').map((r) => r.textContent!.slice(0, 5))).toEqual(['HourT', '08:00', '09:00', '11:00']);
    expect(container.querySelector('a[href="/signup?ref=mt5-analyzer"]')!.parentElement!.textContent).toMatch(/^Keep this as a journal: the same file imports into TradeQut/);

    fireEvent.drop(fileInput().closest('label')!, { dataTransfer: { files: [fixtureFile('mt5.xlsx')] } });
    await waitFor(() => expect(resultPanel().textContent).toContain('MetaTrader 5 report'));
    expect(resultPanel().textContent).toContain('−16.05');
    expect(resultPanel().textContent).toContain('Amounts are in the account currency of the report.');
  });

  it('refuses a file that is not a report with a message, and keeps the page usable', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Mt5ReportAnalyzerPage />);
    fireEvent.drop(fileInput().closest('label')!, { dataTransfer: { files: [textFile('Ticket,Open Time\n1,2026.04.07\n', 'trades.csv')] } });
    expect((await screen.findByRole('alert')).textContent).toMatch(/This is not a MetaTrader report\. Choose the MT4 Detailed Report \(HTML\) or the MT5 history report/);
    expect(screen.queryByRole('table', { name: /By symbol/ })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Try with sample data' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('table', { name: /By symbol/ })).toBeInTheDocument();
  });

  it('shows what a report contains as text, never as markup', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<Mt5ReportAnalyzerPage />);
    const hostile = mt5Report([['2026.04.07 09:00:00', '1', '&lt;img src=x onerror=alert(1)&gt;', '10.00']]);
    await user.upload(fileInput(), textFile(hostile, 'report.html'));
    const symbols = await screen.findByRole('table', { name: /By symbol/ });
    expect(within(symbols).getAllByRole('row')[1].textContent).toContain('<IMG SRC=X ONERROR=ALERT(1)>');
    expect(container.querySelector('article img')).toBeNull();
  });
});
