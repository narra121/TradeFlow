import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'src', 'lib', 'import-preview', '__tests__', 'fixtures');

/** Copies of JournalAWSSetup src/features/import/fixtures (mt4.html, mt4_volume.html, mt5.html, mt5.xlsx) at commit 3195a83. */
export const fixtureFile = (name: string): File => new File([new Uint8Array(readFileSync(join(DIR, name)))], name);

export const textFile = (text: string, name: string): File => new File([text], name);

const MT5_HEAD =
  '<tr><th>Time</th><th>Position</th><th>Symbol</th><th>Type</th><th>Volume</th><th>Price</th><th>S / L</th><th>T / P</th><th>Time</th><th>Price</th><th>Commission</th><th>Swap</th><th>Profit</th></tr>';

/** One Positions row per entry: [open, position, symbol cell (HTML as written), profit]. */
export const mt5Report = (rows: [string, string, string, string][]): string =>
  `<html><body><table><tr><th colspan=13><b>Positions</b></th></tr>${MT5_HEAD}${rows
    .map(
      ([open, id, symbol, profit]) =>
        `<tr><td class="hidden" colspan=8></td><td>${open}</td><td>${id}</td><td>${symbol}</td><td>buy</td><td>0.10</td><td>1.10000</td><td></td><td></td><td>${open}</td><td>1.10100</td><td>-0.50</td><td>0.00</td><td>${profit}</td></tr>`,
    )
    .join('')}<tr><th colspan=13><b>Orders</b></th></tr></table></body></html>`;
