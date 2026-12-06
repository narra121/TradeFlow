import type { Report, ReportTrade } from './readReport';

/** `open` and `close` are `MM-DDTHH:MM` in 2026 on the sample's server clock. */
const trade = (open: string, close: string, symbol: string, net: number): ReportTrade => ({
  symbol,
  openTime: `2026-${open}:00.000Z`,
  closeTime: `2026-${close}:00.000Z`,
  net,
});

/** Invented trades for the "Try with sample data" button of /resources/mt5-report-analyzer; not a real account. */
export const SAMPLE_REPORT: Report = {
  platform: 'mt5',
  currency: 'USD',
  skipped: 0,
  trades: [
    trade('10-05T09:10', '10-05T11:40', 'EURUSD', 42.3),
    trade('10-05T14:35', '10-05T15:20', 'XAUUSD', -61.7),
    trade('10-06T08:05', '10-06T09:50', 'GBPUSD', 55.1),
    trade('10-06T10:20', '10-06T12:05', 'EURUSD', -28.7),
    trade('10-06T15:10', '10-06T16:45', 'USDJPY', 37.9),
    trade('10-07T09:25', '10-07T10:15', 'EURUSD', 31.3),
    trade('10-07T14:40', '10-07T17:30', 'XAUUSD', 118.6),
    trade('10-08T08:15', '10-08T08:55', 'GBPUSD', -44.2),
    trade('10-08T09:30', '10-08T11:10', 'GBPUSD', -39.8),
    trade('10-08T15:05', '10-08T15:50', 'XAUUSD', -72.4),
    trade('10-09T09:00', '10-09T12:20', 'EURUSD', 64.3),
    trade('10-09T14:30', '10-09T14:55', 'USDJPY', -25.6),
    trade('10-12T08:40', '10-12T10:30', 'EURUSD', -30.7),
    trade('10-12T10:05', '10-12T13:45', 'GBPUSD', 81.4),
    trade('10-13T09:15', '10-13T09:55', 'EURUSD', 22.8),
    trade('10-13T15:20', '10-13T18:10', 'XAUUSD', 96.5),
    trade('10-14T08:10', '10-14T09:05', 'USDJPY', -33.9),
    trade('10-14T09:45', '10-14T11:35', 'EURUSD', 47.3),
    trade('10-14T16:00', '10-14T16:40', 'XAUUSD', -58.1),
    trade('10-15T09:05', '10-15T10:50', 'GBPUSD', 59.6),
    trade('10-15T14:50', '10-15T15:25', 'EURUSD', -27.4),
    trade('10-16T08:30', '10-16T11:15', 'EURUSD', 0),
    trade('10-16T15:15', '10-16T16:05', 'XAUUSD', -66.9),
    trade('10-19T09:20', '10-19T10:10', 'USDJPY', 29.4),
    trade('10-19T10:40', '10-19T12:30', 'GBPUSD', -41.5),
    trade('10-20T08:20', '10-20T10:45', 'EURUSD', 52.9),
    trade('10-20T14:45', '10-20T17:05', 'XAUUSD', 134.2),
    trade('10-21T09:35', '10-21T10:20', 'GBPUSD', -36.3),
    trade('10-22T08:50', '10-22T11:25', 'EURUSD', 38.7),
    trade('10-22T15:30', '10-22T16:10', 'USDJPY', -29.8),
    trade('10-23T09:10', '10-23T12:40', 'GBPUSD', 73.2),
    trade('10-23T14:35', '10-23T15:15', 'XAUUSD', -54.6),
  ],
};
