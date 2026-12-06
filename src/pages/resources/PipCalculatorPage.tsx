import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ContentPageShell } from '@/components/content/ContentPageShell';
import {
  CalcLayout,
  FormulaDisclosure,
  LiveResult,
  calcInputClass,
  calcLabelClass,
} from '@/components/content/calculator';
import { SignupCta } from '@/content/components/ArticleParts';
import { calculatorSchema } from '@/config/seo';
import { formatMoney } from '@/lib/format';
import {
  ACCOUNT_CURRENCIES,
  FOREX_PAIRS,
  LOT_SIZES,
  contractSizeOf,
  pipValue,
  type AccountCurrency,
} from '@/content/forexPairs';
import { RbiAlertNote } from '@/content/components/RbiAlertNote';

export function PipCalculatorPage() {
  const [pairIndex, setPairIndex] = useState(0);
  const [lots, setLots] = useState<number>(1);
  const [accountCurrency, setAccountCurrency] = useState<AccountCurrency>('USD');

  const selectedPair = FOREX_PAIRS[pairIndex];
  const contract = contractSizeOf(selectedPair);
  const unitName = contract === 100000 ? 'units' : 'oz';
  const results = useMemo(() => pipValue(selectedPair, lots * contract, accountCurrency), [selectedPair, lots, contract, accountCurrency]);
  const decimals = results.inAccount < 1 ? 4 : 2;
  // Each currency is shown once: the headline is the account currency.
  const showQuote = results.quoteCurrency !== accountCurrency;
  const showUsd = accountCurrency !== 'USD' && results.quoteCurrency !== 'USD';
  const summary = `Pip value ${formatMoney(results.inAccount, accountCurrency, { decimals })} for ${selectedPair.label}, ${lots} lot.`;

  return (
    <ContentPageShell
      title="Pip value calculator - free | TradeQut"
      description="Calculate the value of a pip for any currency pair and lot size in your account currency. Free forex pip calculator."
      path="/resources/pip-calculator"
      jsonLd={calculatorSchema(
        'Pip value calculator',
        'Calculate pip value for any currency pair and lot size in your account currency.',
        '/resources/pip-calculator'
      )}
      maxWidth="max-w-5xl"
    >
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex items-center gap-2 text-sm text-muted-foreground">
          <li>
            <Link to="/resources" className="inline-flex min-h-6 max-md:min-h-11 items-center hover:text-foreground">
              Resources
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-foreground">Pip value calculator</li>
        </ol>
      </nav>

      <h1 className="mb-2 text-[32px] font-semibold leading-tight text-foreground sm:text-[40px]">Pip value calculator</h1>
      <p className="mb-8 text-base text-foreground-soft">
        This calculator gives forex and gold traders the value of one pip for a pair and lot size, in the account currency.
      </p>

      <CalcLayout
        inputs={
          <>
            <div>
              <label htmlFor="currency-pair" className={calcLabelClass}>
                Currency pair
              </label>
              <select id="currency-pair" value={pairIndex} onChange={(e) => setPairIndex(Number(e.target.value))} className={calcInputClass}>
                {FOREX_PAIRS.map((pair, i) => (
                  <option key={pair.value} value={i}>
                    {pair.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lot-size" className={calcLabelClass}>
                Lot size
              </label>
              <select id="lot-size" value={lots} onChange={(e) => setLots(Number(e.target.value))} className={calcInputClass}>
                {LOT_SIZES.map((ls) => (
                  <option key={ls.value} value={ls.value}>
                    {ls.label} ({ls.value} lot = {(ls.value * contract).toLocaleString('en-US')} {unitName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="account-currency" className={calcLabelClass}>
                Account currency
              </label>
              <select
                id="account-currency"
                value={accountCurrency}
                onChange={(e) => setAccountCurrency(e.target.value as AccountCurrency)}
                className={calcInputClass}
              >
                {ACCOUNT_CURRENCIES.map((cur) => (
                  <option key={cur} value={cur}>
                    {cur}
                  </option>
                ))}
              </select>
            </div>
          </>
        }
        result={
          <>
            <h2 className="mb-4 text-base font-semibold text-foreground">Result</h2>
            <p className="text-sm text-muted-foreground">Pip value ({accountCurrency})</p>
            <p className="num mb-4 text-2xl font-semibold text-foreground">
              {formatMoney(results.inAccount, accountCurrency, { decimals })}
            </p>
            {(showQuote || showUsd) && (
              <dl className="grid grid-cols-2 gap-4">
                {showQuote && (
                  <div>
                    <dt className="text-sm text-muted-foreground">Pip value ({results.quoteCurrency})</dt>
                    <dd className="num text-base font-semibold text-foreground">{formatMoney(results.inQuote, results.quoteCurrency, { decimals: results.inQuote < 1 ? 4 : 2 })}</dd>
                  </div>
                )}
                {showUsd && (
                  <div>
                    <dt className="text-sm text-muted-foreground">Pip value (USD)</dt>
                    <dd className="num text-base font-semibold text-foreground">{formatMoney(results.inUsd, 'USD', { decimals: results.inUsd < 1 ? 4 : 2 })}</dd>
                  </div>
                )}
              </dl>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              {selectedPair.label} &middot; Pip size {selectedPair.pipSize} &middot; Rate {selectedPair.rate}
            </p>
            <FormulaDisclosure>
              <p>Pip value in the quote currency = pip size × lots × contract size (100,000 units a lot; 100 oz for gold).</p>
              <p>Converted to USD with the pair rate when USD is the base, at a reference rate for crosses, then to your account currency.</p>
            </FormulaDisclosure>
            <p className="mt-4 rounded border border-warning/40 bg-warning/10 p-3 text-xs text-foreground">
              Exchange rates are approximate and for education only. Use live rates from your broker for real trades.
            </p>
            <LiveResult text={summary} />
          </>
        }
      />

      {/* Educational content */}
      <section className="prose prose-gray dark:prose-invert max-w-none">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          What are pips and how do lot sizes work?
        </h2>
        <p className="text-muted-foreground leading-relaxed mb-4">
          A{' '}
          <Link to="/glossary" className="text-primary underline underline-offset-4">
            pip
          </Link>{' '}
          (percentage in point) is the standard unit of price movement in a currency pair. For
          most pairs, one pip equals 0.0001 (the fourth decimal place). For Japanese yen pairs
          like USD/JPY, one pip equals 0.01 (the second decimal place) because the yen is quoted
          with fewer decimals. Most platforms quote one more decimal than that, a fractional pip
          (pipette) worth a tenth of a pip. The pip value turns a price move into money: the pips
          a trade moves, multiplied by the value of one pip, is its profit or loss in your account
          currency.
        </p>
        <p className="text-muted-foreground leading-relaxed mb-4">
          The lot size is how many units of the base currency you trade. A standard lot is
          100,000 units, a mini lot is 10,000, and a micro lot is 1,000. The pip value scales
          with it: on EUR/USD one pip is worth $10 on a standard lot, $1 on a mini lot and $0.10
          on a micro lot. Gold (XAU/USD) is in the pair list too. Its lot is counted in ounces
          instead of currency units, and the lot size menu shows how many ounces each lot holds.
          Which lot size to trade is a question of{' '}
          <Link to="/resources/position-size" className="text-primary underline underline-offset-4">
            position sizing
          </Link>
          : the amount you are prepared to lose, divided by what the stop costs on one lot.
        </p>
        <p className="text-muted-foreground leading-relaxed mb-4">
          A pip is first worth an amount of the quote currency, the second currency in the pair.
          For a USD-quoted pair like EUR/USD, the pip value is already in US dollars. For a pair
          like USD/JPY it is in Japanese yen, so you divide by the USD/JPY rate to get the value
          in USD. When your account is in a third currency, one more conversion follows. The
          calculator does these conversions at approximate reference rates and shows the pair
          rate it used under the result, so check the figure against your broker&apos;s live
          rate before you rely on it.
        </p>
        <p className="text-muted-foreground leading-relaxed mb-4">
          Before a trade, the pip value gives you the money at risk: the stop distance in pips
          multiplied by the value of one pip. If one pip on a mini lot of GBP/USD is worth $1 and
          your stop loss is 30 pips away, the trade risks $30, before spread and commission. The{' '}
          <Link to="/resources/position-size" className="text-primary underline underline-offset-4">
            position size calculator
          </Link>{' '}
          works the other way, from the amount you choose to risk to the lot size, and the{' '}
          <Link to="/resources/risk-reward" className="text-primary underline underline-offset-4">
            risk-reward calculator
          </Link>{' '}
          compares that risk with the distance to your target.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          A calculator covers the plan. To see whether you kept to the size and the stop, you need
          a record of the trades you took. A{' '}
          <Link to="/forex-trading-journal" className="text-primary underline underline-offset-4">
            forex trading journal
          </Link>{' '}
          keeps it: TradeQut imports your MetaTrader report with the lots, prices, stop and target
          of each closed trade, and Analytics shows results by pair, session, hour and weekday.
          P&amp;L there is in your account currency, not in pips.
        </p>
        <RbiAlertNote listed={['MetaTrader']} />
      </section>
      <SignupCta />
    </ContentPageShell>
  );
}
