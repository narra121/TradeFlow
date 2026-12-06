import { Link } from 'react-router-dom';

export default function WinRateVsProfitFactor() {
  return (
    <>
      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">What is win rate?</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <Link to="/glossary/win-rate" className="text-primary underline underline-offset-4 hover:text-primary/80">Win rate</Link> is the
        percentage of your closed trades that end in profit. It counts the winners and ignores their size:
      </p>
      <div className="bg-card rounded-lg border border-border/50 p-4 mb-6">
        <p className="text-foreground font-mono text-center">
          Win Rate = (Number of Winning Trades / Total Number of Trades) × 100
        </p>
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you take 100 trades and 60 are profitable, your win rate is 60%. It is usually the first metric
        a trader learns, and a high one feels good, because every winning trade seems to confirm your
        analysis. But win rate says nothing about how much you make when you win or how much you lose
        when you are wrong. A trader with a 90% win rate can still empty an account if the 10% of losing
        trades are large enough. Decide how you count break-even trades as well. If they are losses in
        one month and left out in the next, the two win rates cannot be compared.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">What is profit factor?</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        <Link to="/glossary/profit-factor" className="text-primary underline underline-offset-4 hover:text-primary/80">Profit factor</Link> is
        the ratio between the money your winning trades make and the money your losing trades lose:
      </p>
      <div className="bg-card rounded-lg border border-border/50 p-4 mb-6">
        <p className="text-foreground font-mono text-center">
          Profit Factor = Gross Profit / Gross Loss
        </p>
      </div>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A profit factor of 1.0 means you are breaking even: every dollar won is offset by a dollar lost.
        Below 1.0 you are losing money overall. At 1.5 you earn $1.50 for every $1.00 you lose, and at
        2.0 your gross profit is twice your gross loss. Profit factor moves with both how often you win
        and how large the wins and losses are, so it says more than win rate about whether a strategy
        makes money. With only a few losing trades, though, the gross loss is small, and a single large
        win or loss can move the ratio a long way, so check how many trades are behind the number.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">When high win rate loses money</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Take a hypothetical trader with 100 trades and an 80% win rate. The win rate looks strong until
        you add up the money:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>80 winning trades with an average gain of $50 each = $4,000 gross profit</li>
        <li>20 losing trades with an average loss of $300 each = $6,000 gross loss</li>
        <li>Net result: −$2,000 (a loss despite winning 80% of the time)</li>
        <li>Profit factor: $4,000 / $6,000 = 0.67</li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        The figures are made up, but the habit behind them is common. The trader holds losers in the
        hope of a reversal, so a loss that should have been $50 becomes $300, and closes winners as soon
        as a trade shows a small profit. The win rate looks fine on its own, while the profit factor of
        0.67 shows that the losses are one and a half times the profits. Averaging down into losing
        positions and trading without{' '}
        <Link to="/glossary#stop-loss" className="text-primary underline underline-offset-4 hover:text-primary/80">stop-loss</Link> orders
        both produce this profile.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">When low win rate makes money</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        A second hypothetical trader has only a 35% win rate, which many beginners
        would take as a reason to drop the strategy. The money says otherwise:
      </p>
      <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-6">
        <li>35 winning trades with an average gain of $500 each = $17,500 gross profit</li>
        <li>65 losing trades with an average loss of $100 each = $6,500 gross loss</li>
        <li>Net result: +$11,000 (a significant profit despite losing 65% of the time)</li>
        <li>Profit factor: $17,500 / $6,500 = 2.69</li>
      </ul>
      <p className="text-muted-foreground leading-relaxed mb-4">
        This is the profile of a trend-following or breakout trader. Most breakout attempts fail, and
        each failure costs a small, fixed amount. When a breakout works, the trader stays in and lets
        the winner run to several times that amount. The profit factor of 2.69 means $2.69 made for
        every $1.00 lost. The strategy is harder to live with, because losing trades come more often,
        but on these numbers it makes money and the high-win-rate strategy above does not. With wins
        averaging five times the size of losses, it would stay profitable at any win rate above about
        17%, because the break-even win rate at that payoff is 1 ÷ 6.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">Which should you optimize?</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        If you could track only one of the two, track profit factor, because it reflects both how often
        you win and how large the wins are against the losses. Above 1.0 you are making money, and
        below it you are not.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Tracking both is better, because the pair describes how you trade. A scalping or mean-reversion
        record usually pairs a high win rate with a modest profit factor, because it is built from many
        small wins and the occasional larger loss. A swing or trend-following record pairs a lower win
        rate with a higher profit factor, because a few large wins pay for many small losses. Neither
        style is better than the other. Either works if your profit factor stays above 1.0 after
        commissions, slippage, and fees.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Tracking <Link to="/blog/trading-metrics-that-matter" className="text-primary underline underline-offset-4 hover:text-primary/80">the right
        combination of metrics</Link> also shows why your results changed.
        If your win rate drops but your profit factor stays the same, you may be taking fewer but better
        trades. If your win rate rises but your profit factor drops, you might be cutting winners too early.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        To see where the two meet, put your win rate, average win and average loss into the{' '}
        <Link to="/resources/expectancy-calculator" className="text-primary underline underline-offset-4 hover:text-primary/80">expectancy and
        break-even win rate calculator</Link>: it shows the result per trade after charges and the win rate your payoff needs to break even.
        The{' '}
        <Link to="/blog/trading-expectancy-formula" className="text-primary underline underline-offset-4 hover:text-primary/80">expectancy formula</Link>{' '}
        explains how the two numbers combine into one average result per trade.
      </p>

      <h2 className="text-2xl font-semibold text-foreground mt-8 mb-4">How to track both in your journal</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Both numbers come from the same fields: the entry price, exit price, and position size of every
        trade, plus the fees if you want the result net. Working them out by hand in a spreadsheet is
        slow and easy to get wrong. TradeQut calculates both metrics across your
        entire trade history or any filtered subset: by account, date range, instrument, or strategy.
        The analytics dashboard shows win rate next to profit factor, so you can see whether a high
        win rate is turning into profit.
      </p>
      <p className="text-muted-foreground leading-relaxed mb-4">
        Review both every week and look for the two moving apart. If win rate is climbing while profit
        factor is flat or falling, your winners are probably getting smaller or your losses larger.
        Read them together with your{' '}
        <Link to="/blog/risk-reward-ratio-guide" className="text-primary underline underline-offset-4 hover:text-primary/80">risk-reward ratio</Link>.
        The three numbers tell you how often you win, how much you make when you win, and how much
        you lose when you are wrong.
      </p>
    </>
  );
}
