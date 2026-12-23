import { Link } from 'react-router-dom';
import { ScrollRegion } from '@/components/content/ScrollRegion';

export default function TradingJournalTemplate() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Required fields for every trade
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A trading journal template makes you record the same fields for every trade, whether you
        have just had a big win or a frustrating loss. That sameness is what lets you compare trades
        later. A win rate by setup or an average P&L by hour only means something if every entry has
        the setup and the time filled in.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Every trade entry needs these fields:
      </p>
      <ScrollRegion label="Required fields for every trade" className="mb-6">
        <table className="w-full text-sm text-muted-foreground border border-border/50 rounded-lg">
          <thead>
            <tr className="bg-card">
              <th className="text-left px-4 py-3 text-foreground font-semibold border-b border-border/50">
                Field
              </th>
              <th className="text-left px-4 py-3 text-foreground font-semibold border-b border-border/50">
                Example
              </th>
              <th className="text-left px-4 py-3 text-foreground font-semibold border-b border-border/50">
                Why it matters
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 font-medium text-foreground">Symbol</td>
              <td className="px-4 py-3">EUR/USD, AAPL, BTC</td>
              <td className="px-4 py-3">Lets you compare results by instrument</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 font-medium text-foreground">Direction</td>
              <td className="px-4 py-3">Long / Short</td>
              <td className="px-4 py-3">Shows whether you do better long or short</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 font-medium text-foreground">Entry price</td>
              <td className="px-4 py-3">$187.45</td>
              <td className="px-4 py-3">Shows how close you got to the planned entry</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 font-medium text-foreground">Exit price</td>
              <td className="px-4 py-3">$191.20</td>
              <td className="px-4 py-3">With the entry and size, gives the realized P&L</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 font-medium text-foreground">Position size</td>
              <td className="px-4 py-3">50 shares / 0.5 lots</td>
              <td className="px-4 py-3">Checks the size against your risk limit</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 font-medium text-foreground">Date &amp; time</td>
              <td className="px-4 py-3">2026-04-21 10:32 AM</td>
              <td className="px-4 py-3">Lets you compare results by time of day</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="px-4 py-3 font-medium text-foreground">Outcome</td>
              <td className="px-4 py-3">Win / Loss / Breakeven</td>
              <td className="px-4 py-3">
                <Link to="/glossary/win-rate" className="text-primary underline underline-offset-4 hover:text-primary/80">
                  Win rate
                </Link>{' '}
                calculation
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-medium text-foreground">P&L</td>
              <td className="px-4 py-3">+$187.50</td>
              <td className="px-4 py-3">The result of the trade in money</td>
            </tr>
          </tbody>
        </table>
      </ScrollRegion>
      <p className="text-muted-foreground leading-relaxed mb-4">
        These eight fields are enough for the basic numbers: win rate by symbol, average P&L by time
        of day, and whether your position size stays consistent. If you log nothing else, log these.
        If you trade with a stop, make the stop-loss price and the fees required too. The stop gives
        the planned risk, which you need to state a result as an{' '}
        <Link to="/blog/r-multiple-explained" className="text-primary underline underline-offset-4 hover:text-primary/80">
          R multiple
        </Link>
        , and the fees turn gross P&L into net.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Optional context fields
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The required fields tell you <em>what</em> happened. Context fields help you work out{' '}
        <em>why</em>. Your journal works without them, but they give your{' '}
        <Link to="/blog/how-to-review-trades" className="text-primary underline underline-offset-4 hover:text-primary/80">
          weekly reviews
        </Link>{' '}
        more to compare.
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>
          <strong className="text-foreground">Strategy or setup name.</strong> Label every trade
          with the pattern you traded: "Bull Flag Breakout," "VWAP Reversal," "Earnings Gap Fill."
          You can then compare results across setups and see which ones make money.
        </li>
        <li>
          <strong className="text-foreground">Trading session.</strong> The Asian, London or New
          York{' '}
          <Link to="/resources/forex-market-hours" className="text-primary underline underline-offset-4 hover:text-primary/80">
            forex session
          </Link>
          , or pre-market, regular hours and after-hours for stocks. An edge can hold in one window
          and not in another, and this field is how you find out.
        </li>
        <li>
          <strong className="text-foreground">Market conditions.</strong> Was the overall market
          trending, ranging, or volatile? A strategy can do well in trends and fail in choppy
          conditions.
        </li>
        <li>
          <strong className="text-foreground">News or catalyst.</strong> A central bank decision,
          an economic release, earnings. If a catalyst drove the trade, record it so you can compare
          your catalyst trades with your technical setups.
        </li>
        <li>
          <strong className="text-foreground">Emotional state.</strong> Use a short fixed scale:
          calm, slightly anxious, anxious, frustrated, euphoric. After a few dozen trades you can
          compare your results by state.
        </li>
        <li>
          <strong className="text-foreground">Screenshots.</strong> A chart image at entry and
          exit records what a written description leaves out. Mark your entry, stop loss, and target
          on the chart. Months later you can see what you saw at the time.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        The mistake and lesson fields
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you make one optional field mandatory, make it the mistake and lesson pair. Fill it in
        on winning trades too. A trade can make money and still break your plan, and the P&L will
        not show that. Leave the mistake blank when there was none, so that a filled field always
        means something.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Common mistakes to watch for:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>Entered before the setup fully formed (impatience)</li>
        <li>Moved stop loss to avoid being stopped out (hope)</li>
        <li>Sized up after a winning streak (overconfidence)</li>
        <li>Traded a symbol not on the watchlist (boredom)</li>
        <li>Held through a predetermined exit signal (greed)</li>
        <li>
          Took a{' '}
          <Link to="/blog/mistakes-new-traders-make" className="text-primary underline underline-offset-4 hover:text-primary/80">
            revenge trade
          </Link>{' '}
          after a loss (anger)
        </li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Write the lesson as something you can do on the next trade. "I need to be more disciplined"
        gives you nothing to check. "I will set a hard stop in the platform before entering, not a
        mental stop" does, because at the next review you can see whether you did it.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Why templates prevent lazy logging
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Without a template, every entry starts with a decision: "What should I write about this
        trade?" That small effort is enough to make you skip entries when you are tired, rushed, or
        upset after a loss, and those are the trades you most need on record.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A template removes that decision. You open the form, fill in the fields, and close it.
        Because every entry has the same fields, the entries can be compared with each other. Patchy
        entries give patchy data: if the session is filled in on half your trades, a result by
        session describes only that half.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A form is also quicker than free writing. Picking a setup from a list and typing a price
        takes seconds, while a paragraph about each trade takes minutes. Time a few of your own
        entries both ways to see the difference, then multiply it by the number of trades you take
        in a day. A journal that takes a few minutes a day is one you are more likely to still be
        keeping next year.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">
        Using the template in TradeQut
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        TradeQut's trade pane follows this template. When you add a trade, it asks
        for the account, symbol, direction, entry and exit prices, stop loss, size, open and close
        times and fees, then the journal fields: strategy, session, mistakes, broken rules, a key
        lesson, notes and screenshots.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Mistakes and the lesson are fields of their own on the trade form, so they can be counted
        and grouped later, which text inside a notes box cannot. You can attach chart
        screenshots, add tags, and mark which of your{' '}
        <Link to="/blog/why-trading-rules-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">
          trading rules
        </Link>
        {' '}a trade broke.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Strategies, sessions and mistakes come from pick lists you edit in Settings, so the same
        value is spelled the same way every time and can be grouped later. For a walkthrough of
        adding a trade, see the{' '}
        <Link to="/guide" className="text-primary underline underline-offset-4 hover:text-primary/80">
          TradeQut User Guide
        </Link>
        .
      </p>
      <p className="text-muted-foreground leading-relaxed mb-6">
        Start with the required fields and the mistake and lesson pair, and add a context field
        when a review raises a question it would answer. If you would rather keep the journal in a
        spreadsheet, the{' '}
        <Link to="/blog/trading-journal-excel-template" className="text-primary underline underline-offset-4 hover:text-primary/80">
          trading journal Excel template
        </Link>{' '}
        has the columns and formulas.
      </p>
    </>
  );
}
