import { Link } from 'react-router-dom';

export default function ForexTradingJournal() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Pips vs. dollar P&L: why both matter</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A trade that gains 50 pips on a micro lot has a very different dollar impact than 50 pips on a standard lot,
        although the trade idea was equally good. A forex trading journal therefore tracks both pip performance and
        dollar{' '}
        <Link to="/glossary#pnl" className="text-primary underline underline-offset-4 hover:text-primary/80">P&L</Link> (in practice, P&L in
        your account currency). Pips measure the quality of your entries and exits, independent of position size.
        Dollar P&L measures what the trade did to your account after size, commission and swap. The{' '}
        <Link to="/resources/pip-calculator" className="text-primary underline underline-offset-4 hover:text-primary/80">pip value calculator</Link>{' '}
        converts one into the other for your pair and lot size.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Tracking pips alone can mask poor{' '}
        <Link to="/glossary#position-sizing" className="text-primary underline underline-offset-4 hover:text-primary/80">position sizing</Link>.
        A trader who gains 200 pips on small lots but loses 100 pips on oversized lots can end the week negative in
        dollar terms with a positive pip count. Tracking only dollar P&L can hide whether your analysis is sound: if
        the week is profitable only because one large position happened to win, the strategy is less reliable than the
        dollar figure suggests. Record both for every trade, and compare them during your weekly review.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Session timing: London, New York, Tokyo, Sydney</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The forex market trades 24 hours a day, five days a week, but volatility, liquidity, and tradeable setups cluster
        around four major sessions: Sydney (22:00 to 07:00 UTC), Tokyo (00:00 to 09:00 UTC), London (08:00 to 17:00
        UTC), and New York (13:00 to 22:00 UTC). These are round figures: London, New York and Sydney move by an hour
        when their clocks change, and the{' '}
        <Link to="/resources/forex-market-hours" className="text-primary underline underline-offset-4 hover:text-primary/80">forex market hours</Link>{' '}
        page shows the sessions in your time zone. The London-New York overlap from 13:00 to 17:00 UTC is typically the
        most active window, with the highest volume and tightest spreads on major pairs.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Your journal should record which session each trade was taken during. With enough trades in each, you can see
        which sessions suit your strategy. A breakout trader may find that London open provides the best setups, while
        a range trader might perform best during the Asian session when markets are calmer. Tag the session when you
        enter, in one fixed time zone, because working it out later from broker server times is tedious. The{' '}
        <Link to="/blog/trading-analytics-find-edge" className="text-primary underline underline-offset-4 hover:text-primary/80">analytics breakdown</Link>{' '}
        by time of day then does the grouping.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Currency pair analysis</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Currency pairs behave differently, and most traders handle some better than others. Your journal should track
        performance per pair so you can see which ones your results come from. Separate your pairs into categories:
        majors (EUR/USD, GBP/USD, USD/JPY), minors (EUR/GBP, AUD/NZD), and exotics (USD/TRY, EUR/ZAR).
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Majors tend to have tighter spreads. Minors leave the dollar out, so they move on different news. Exotics
        carry wider spreads and higher swap costs, which hurts strategies that rely on small moves or long holding
        periods. After 50 to 100 trades with pair-level data, you can decide which pairs to focus on and which to drop
        from your watchlist, on your own numbers.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Swap and rollover costs</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Swap rates are the interest charges or credits applied to positions held overnight. They vary by broker, pair,
        and direction (long vs. short). On some pairs, the swap is large enough to erode a profitable trade held for
        several days. Triple swaps on Wednesdays (to account for the weekend) cost the most on exotic pairs.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A forex journal should record swap as a separate figure for any trade held overnight. When reviewing your
        swing trades, calculate the net P&L after swap. If the edge disappears once swap is counted, the choices are a
        shorter holding period or pairs with a better swap rate in your direction. MetaTrader reports list commission
        and swap in separate columns, so the figures are already in the file you export.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">News event tracking: NFP, FOMC, and beyond</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Scheduled macroeconomic releases move currencies hard. Non-Farm Payrolls (NFP), Federal Open Market Committee
        (FOMC) rate decisions, Consumer Price Index (CPI), and central bank speeches can move a currency pair a long
        way within minutes. Your journal should tag trades that occurred during or immediately after major news
        events.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The tag does two jobs. First, it shows whether your strategy performs better or worse around news events. If
        your win rate drops on news days, you should add a rule to{' '}
        <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">avoid trading</Link>{' '}
        during those windows. Second, it lets you look at your results with the news trades taken out, which gives a
        cleaner picture of how your strategy performs under normal conditions. Compare your win rate with and without
        the tagged trades: a gap of 5 to 10 percentage points would be reason enough for the rule.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Forex-specific journal fields</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        On top of the standard journal fields that every trader needs, a forex journal should carry these six.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li><strong className="text-foreground">Pip value at entry:</strong> Record the pip value for your lot size and the pair being traded. It varies between pairs and account currencies.</li>
        <li><strong className="text-foreground">Spread at entry:</strong> Spreads widen during low liquidity and news events. A record of the spread you paid shows when execution costs are hurting your results.</li>
        <li><strong className="text-foreground">Session tag:</strong> Mark whether the trade was taken during Asian, London, New York, or the overlap.</li>
        <li><strong className="text-foreground">Swap charged or credited:</strong> Record the overnight interest for any trade held past the daily rollover.</li>
        <li><strong className="text-foreground">News proximity:</strong> Tag whether a major economic event occurred within one hour of the trade entry.</li>
        <li><strong className="text-foreground">Correlation check:</strong> Note whether you had another open position on a correlated pair (long EUR/USD and long GBP/USD at the same time is close to a double position against the dollar).</li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        With these fields filled in, a weekly review can answer forex-specific questions: which sessions produce your
        best trades, which pairs keep underperforming, and how much commission and swap take from your results. In
        TradeQut, MetaTrader 4 and 5 reports import with their commission and swap columns, and Analytics breaks results
        down by symbol, by the session you tag and by hour (see the{' '}
        <Link to="/forex-trading-journal" className="text-primary underline underline-offset-4 hover:text-primary/80">forex trading journal</Link>{' '}
        page). Import your history through a{' '}
        <Link to="/blog/importing-trades-from-broker" className="text-primary underline underline-offset-4 hover:text-primary/80">MetaTrader report, a CSV or screenshots</Link>{' '}
        and the review starts from real numbers.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you trade from India: the Reserve Bank of India publishes an{' '}
        <a
          href="https://rbi.org.in/scripts/bs_viewcontent.aspx?Id=4235"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Alert List
        </a>{' '}
        of entities that are not authorised to deal in forex under FEMA or to run a forex electronic trading platform.
        RBI says the list is not exhaustive, so an entity missing from it should not be assumed to be authorised. Check
        RBI&apos;s current list before you open an account with a broker or a prop firm. TradeQut recommends no firm or
        broker.
      </p>
    </>
  );
}
