import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/test/test-utils';
import { getPublicRoutes } from '@/content/route-registry';
import { TRIAL_DAYS } from '@/content/product-facts';
import { ZERODHA_FIXTURE_CSV } from '@/lib/import-preview/__tests__/zerodhaFixture';
import { ZerodhaTradebookAnalyzerPage } from '../resources/ZerodhaTradebookAnalyzerPage';

const FORBIDDEN = [
  /\bbest\b/i,
  /#1\b/,
  /number one/i,
  /top[- ]rated/i,
  /guaranteed/i,
  /free forever/i,
  /auto-?sync/i,
  /\b\d[\d,]* (active )?(users|customers|traders use)\b/i,
  /Trade Qut|Tradequt|TradeQuest/,
  /India[- ]only/i,
  /Zerodha[^.]*\b(wrong|incorrect|mistake)/i,
];

const HEADER = 'symbol,isin,trade_date,exchange,segment,series,trade_type,auction,quantity,price,trade_id,order_id,order_execution_time';

afterEach(cleanup);

const renderPage = () => renderWithProviders(<ZerodhaTradebookAnalyzerPage />);
const tool = () => screen.getByRole('heading', { level: 2, name: 'Analyze a tradebook' }).closest('section')!;
const fileInput = () => screen.getByLabelText('Zerodha tradebook CSV') as HTMLInputElement;

/** The page reads the file with File.arrayBuffer(); the bytes are attached here so the test does not depend on jsdom's Blob. */
function csvFile(content: string | Uint8Array, name = 'tradebook-FO.csv'): File {
  const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : content;
  const file = new File([bytes], name, { type: 'text/csv' });
  Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
  return file;
}

const choose = (file: File) => fireEvent.change(fileInput(), { target: { files: [file] } });
const stat = (label: string) => within(tool()).getByText(label, { selector: 'dt' }).parentElement!.textContent ?? '';
const tableRows = (caption: RegExp) =>
  [...within(tool()).getByRole('table', { name: caption }).querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('th,td')].map((c) => c.textContent ?? ''));

describe('Zerodha tradebook analyzer page', () => {
  it('opens with one h1, a labelled file field and no figures', () => {
    const { container } = renderPage();
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Zerodha tradebook analyzer' })).toBeInTheDocument();
    expect(fileInput().type).toBe('file');
    expect(fileInput().accept).toBe('.csv,text/csv');
    expect(screen.getByRole('button', { name: 'Choose CSV file' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'Results' })).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Brokerage per executed order (₹)')).toHaveValue('20');
  });

  it('the sample button shows clearly labelled sample results and the import offer', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('button', { name: 'Try with sample data' }));

    expect(within(tool()).getByText(/^Sample data: made-up trades and prices, not a real account\./)).toBeInTheDocument();
    expect(stat('Round trips closed')).toContain('14');
    expect(stat('Gross realised P&L')).toContain('+₹4,871.75');
    expect(stat('Win rate')).toContain('50.0%');
    expect(stat('Win rate')).toContain('7 of 14');
    expect(stat('Profit factor')).toContain('1.69');
    expect(stat('Average win')).toContain('+₹1,704.18');
    expect(stat('Average loss')).toContain('₹1,008.21');
    expect(stat('Largest win')).toContain('+₹4,420.00');
    expect(stat('Largest loss')).toContain('₹3,380.00');
    expect(stat('Max drawdown')).toContain('₹4,490.00');
    expect(stat('Estimated charges')).toContain('8 of 14 round trips');

    expect(tableRows(/^By segment/).map((r) => r.slice(0, 2))).toEqual([
      ['Equity intraday', '4'],
      ['Equity delivery', '2'],
      ['F&O futures', '2'],
      ['F&O options', '6'],
    ]);
    expect(tableRows(/^By weekday/).map((r) => r[0])).toEqual(['Monday', 'Tuesday', 'Thursday', 'Friday']);
    expect(tableRows(/^By underlying or symbol/)[0].slice(0, 2)).toEqual(['NIFTY', '8']);
    expect(tableRows(/^Round trips, newest first/)).toHaveLength(14);

    const left = within(tool()).getByRole('heading', { level: 3, name: 'Left out or assumed' }).parentElement!.textContent ?? '';
    expect(left).toContain('1 position is still open');
    expect(left).toContain('1 sale of shares has no buy in the file');
    expect(left).toContain('1 bought option has no closing trade');

    const offer = within(tool()).getByRole('link', { name: 'Import your tradebook into TradeQut' });
    expect(offer).toHaveAttribute('href', '/signup?ref=zerodha-analyzer');
    expect(offer.parentElement!.textContent).toContain('Your own tradebook gets the same breakdown here, and the same file imports into TradeQut.');
    expect(offer.parentElement!.textContent).toContain(`${TRIAL_DAYS}-day free trial with every Pro feature, no card.`);
    await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Analysis ready: 14 round trips, gross P&L +₹4,871.75, win rate 50.0%.'));
  });

  it('a chosen tradebook file is paired first in, first out, with charges on the NSE option trade', async () => {
    const user = userEvent.setup();
    renderPage();
    choose(csvFile(ZERODHA_FIXTURE_CSV, 'tradebook-AB1234-FO.csv'));

    await screen.findByRole('heading', { level: 2, name: 'Results' });
    expect(within(tool()).getByText('tradebook-AB1234-FO.csv')).toBeInTheDocument();
    expect(within(tool()).queryByText(/^Sample data/)).not.toBeInTheDocument();
    expect(tool().textContent).toContain('8 executions read, dated 6 Apr 2026 to 9 Apr 2026 (IST). Nothing was uploaded.');
    expect(stat('Round trips closed')).toContain('3');
    expect(stat('Gross realised P&L')).toContain('+₹2,431.25');
    expect(stat('Estimated charges')).toContain('₹72.90');
    expect(stat('Estimated charges')).toContain('1 of 3 round trips');
    expect(stat('Net P&L after estimated charges')).toContain('+₹2,358.35');
    expect(stat('Win rate')).toContain('100.0%');
    const offer = within(tool()).getByRole('link', { name: 'Import this file into TradeQut' });
    expect(offer).toHaveAttribute('href', '/signup?ref=zerodha-analyzer');
    expect(offer.parentElement!.textContent).toContain('The same tradebook file imports into TradeQut.');

    expect(tableRows(/^Estimated charges on 1 NSE futures or options round trip/)).toEqual([
      ['Brokerage', '₹40.00'],
      ['STT', '₹16.90'],
      ['NSE transaction charge', '₹7.21'],
      ['NSE IPFT contribution', '₹0.00'],
      ['SEBI turnover fee', '₹0.02'],
      ['Stamp duty', '₹0.27'],
      ['GST', '₹8.50'],
      ['Total', '₹72.90'],
    ]);
    expect(tableRows(/^Round trips, newest first/).map((r) => [r[1], r[3], r[7]])).toEqual([
      ['RELIANCE', 'Long', '+₹100.00'],
      ['NIFTY2641324000CE', 'Long', '+₹2,231.25'],
      ['INFY', 'Long', '+₹100.00'],
    ]);

    const brokerage = screen.getByLabelText('Brokerage per executed order (₹)');
    await user.clear(brokerage);
    await user.type(brokerage, '0');
    expect(stat('Estimated charges')).toContain('₹25.70');
    expect(stat('Net P&L after estimated charges')).toContain('+₹2,405.55');
  });

  it('refuses a file that is not a tradebook, an Excel file and an oversized file, and shows no figures', async () => {
    renderPage();
    choose(csvFile('Date,Time,Name,Buy/Sell,Trade Price,Trade No\n01-04-2026,09:20,INFY,B,1500,1', 'orders.csv'));
    expect((await screen.findByRole('alert')).textContent).toMatch(/^This does not look like a Zerodha Console tradebook\./);
    expect(screen.queryByRole('heading', { level: 2, name: 'Results' })).not.toBeInTheDocument();

    choose(csvFile(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00]), 'tradebook.xlsx'));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/^This is an Excel \(XLSX\) file\./));

    const big = csvFile(HEADER, 'tradebook.csv');
    Object.defineProperty(big, 'size', { value: 10 * 1024 * 1024 + 1 });
    choose(big);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/^The file is larger than 10 MB\./));
    expect(screen.queryByRole('heading', { level: 2, name: 'Results' })).not.toBeInTheDocument();
  });

  it('a file over the Import page limit is analyzed, and the offer says to import shorter date ranges', async () => {
    renderPage();
    const file = csvFile(ZERODHA_FIXTURE_CSV, 'tradebook-EQ.csv');
    Object.defineProperty(file, 'size', { value: 4 * 1024 * 1024 + 1 });
    choose(file);
    await screen.findByRole('heading', { level: 2, name: 'Results' });
    expect(stat('Round trips closed')).toContain('3');
    const offer = within(tool()).getByRole('link', { name: 'Import your tradebook into TradeQut' });
    expect(offer.parentElement!.textContent).toContain('TradeQut imports tradebook files of up to 4 MB and 5,000 trades each, so download this history from Console in shorter date ranges');
    expect(within(tool()).queryByText(/The same tradebook file imports/)).not.toBeInTheDocument();
  });

  it('a refused file replaces the results of the file before it', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('button', { name: 'Try with sample data' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Results' })).toBeInTheDocument();
    choose(csvFile('a,b\n1,2', 'notes.csv'));
    await screen.findByRole('alert');
    expect(screen.queryByRole('heading', { level: 2, name: 'Results' })).not.toBeInTheDocument();
  });

  it('shows markup in the file and in its name as text, never as elements', async () => {
    renderPage();
    const symbol = '<img src=x onerror=alert(1)>';
    choose(
      csvFile(
        [
          HEADER,
          `"${symbol}",,2026-04-07,NSE,EQ,EQ,buy,false,10,100.00,1,11,2026-04-07T09:20:00`,
          `"${symbol}",,2026-04-07,NSE,EQ,EQ,sell,false,10,101.00,2,12,2026-04-07T10:20:00`,
        ].join('\n'),
        '<b>tradebook</b><script>alert(1)</script>.csv',
      ),
    );
    await screen.findByRole('heading', { level: 2, name: 'Results' });
    expect(tool().querySelector('img, script, b')).toBeNull();
    expect(within(tool()).getByText('<b>tradebook</b><script>alert(1)</script>.csv')).toBeInTheDocument();
    expect(tool().textContent!.toLowerCase()).toContain(symbol);
    expect(stat('Gross realised P&L')).toContain('+₹10.00');
  });

  it('carries the static sections, glossary links and sources, and links only to pages that exist', () => {
    const { container } = renderPage();
    const headings = [...container.querySelectorAll('h2')].map((h) => h.textContent);
    for (const h of ['How to download the tradebook from Console', 'What the numbers mean', "Why this can differ from Console's P&L statement", 'Privacy: the file stays in your browser', 'Limits']) {
      expect(headings, h).toContain(h);
    }
    const paths = new Set(getPublicRoutes().map((r) => r.path));
    const internal = [...container.querySelectorAll('article a[href^="/"]')].map((a) => (a.getAttribute('href') ?? '').split(/[#?]/)[0]);
    for (const href of internal) expect(paths.has(href) || href === '/signup', `links to ${href}`).toBe(true);
    for (const href of ['/glossary/win-rate', '/glossary/profit-factor', '/glossary/maximum-drawdown', '/blog/zerodha-tradebook-pnl', '/zerodha-trading-journal', '/fo-trading-journal', '/trading-journal-india']) {
      expect(internal, href).toContain(href);
    }
    const external = [...container.querySelectorAll('article a[href^="http"]')].map((a) => a.getAttribute('href'));
    expect(external).toContain('https://zerodha.com/charges');
    expect(external.filter((h) => h!.startsWith('https://support.zerodha.com/')).length).toBeGreaterThanOrEqual(4);
    expect(paths.has('/resources/zerodha-tradebook-analyzer')).toBe(true);
  });

  it('makes no ranking, user-base or India-only claims and is not tax advice', () => {
    const { container } = renderPage();
    const text = container.textContent ?? '';
    for (const re of FORBIDDEN) expect(text, String(re)).not.toMatch(re);
    expect(text).toContain('TradeQut');
    expect(text).toMatch(/Nothing here is tax advice/);
    expect(text).toMatch(/never uploaded/);
    expect(text).toContain('not only for Indian markets');
  });

  it('shows the FAQ it sends as FAQPage JSON-LD, with a title and description that fit a results page', async () => {
    const { container } = renderPage();
    const questions = [...container.querySelector('#faq')!.closest('section')!.querySelectorAll('h3')].map((h) => h.textContent ?? '');
    expect(questions.length).toBeGreaterThanOrEqual(4);
    expect(questions.length).toBeLessThanOrEqual(6);

    let graph: { '@type': string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[]; url?: string }[] = [];
    await waitFor(() => {
      const script = document.querySelector('script[type="application/ld+json"]');
      expect(script).not.toBeNull();
      graph = JSON.parse(script!.textContent!)['@graph'];
    });
    const faq = graph.find((n) => n['@type'] === 'FAQPage')!.mainEntity!;
    expect(faq.map((e) => e.name)).toEqual(questions);
    const visibleAnswers = [...container.querySelector('#faq')!.closest('section')!.querySelectorAll('h3 + p')].map((p) => p.textContent);
    expect(faq.map((e) => e.acceptedAnswer.text)).toEqual(visibleAnswers);
    expect(graph.find((n) => n['@type'] === 'WebApplication')!.url).toBe('https://tradequt.com/resources/zerodha-tradebook-analyzer');

    await waitFor(() => expect(document.title).toBe('Zerodha Tradebook Analyzer: Free P&L and Win Rate | TradeQut'));
    expect(document.title.length).toBeLessThanOrEqual(60);
    expect(document.querySelector('meta[name="description"]')!.getAttribute('content')!.length).toBeLessThanOrEqual(160);
  });
});
