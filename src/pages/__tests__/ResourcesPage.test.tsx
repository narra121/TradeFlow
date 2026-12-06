import { describe, it, expect } from 'vitest';
import { renderWithProviders, screen } from '@/test/test-utils';
import { ResourcesPage } from '../resources/ResourcesPage';

describe('ResourcesPage', () => {
  it('renders the page title', () => {
    renderWithProviders(<ResourcesPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Trading calculators' })).toBeInTheDocument();
  });

  it('renders calculator cards', () => {
    renderWithProviders(<ResourcesPage />);
    expect(screen.getByText('Position size calculator')).toBeInTheDocument();
    expect(screen.getByText('Risk-reward calculator')).toBeInTheDocument();
    expect(screen.getByText('Pip value calculator')).toBeInTheDocument();
  });

  it('has links to calculator pages', () => {
    renderWithProviders(<ResourcesPage />);
    const links = screen.getAllByText('Open calculator');
    expect(links.length).toBe(10);
  });

  it('links the India F&O tools, the Excel template and the SEBI study', () => {
    renderWithProviders(<ResourcesPage />);
    for (const href of ['/resources/expectancy-calculator', '/resources/fo-turnover-calculator', '/resources/zerodha-tradebook-analyzer', '/resources/fo-charges-rates', '/blog/trading-journal-excel-template', '/sebi-fo-study']) {
      expect(document.querySelector(`a[href="${href}"]`), href).not.toBeNull();
    }
  });

  it('links the forex and prop-firm tools', () => {
    renderWithProviders(<ResourcesPage />);
    for (const href of ['/resources/forex-market-hours', '/resources/prop-firm-drawdown-calculator', '/resources/margin-calculator', '/resources/risk-of-ruin-calculator', '/resources/compounding-calculator', '/resources/equity-curve-simulator', '/resources/mt5-report-analyzer', '/resources/forex-market-hours/new-york-session', '/resources/forex-market-hours/london-session', '/resources/forex-market-hours/asian-session', '/resources/forex-market-hours/london-new-york-overlap']) {
      expect(document.querySelector(`a[href="${href}"]`), href).not.toBeNull();
    }
  });

  it('renders calculator descriptions', () => {
    renderWithProviders(<ResourcesPage />);
    expect(
      screen.getByText(/Lots for forex and gold, shares for stocks, lots for futures and options/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Determine your risk-reward ratio/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Calculate the value of a pip for any currency pair/)
    ).toBeInTheDocument();
  });

  it('renders the footer with copyright', () => {
    renderWithProviders(<ResourcesPage />);
    const year = new Date().getFullYear();
    expect(screen.getByText(new RegExp(`${year} TradeQut`))).toBeInTheDocument();
  });

  it('renders the subtitle text', () => {
    renderWithProviders(<ResourcesPage />);
    expect(
      screen.getByText(/Free tools to size positions, check risk-reward and value a pip/)
    ).toBeInTheDocument();
  });
});
