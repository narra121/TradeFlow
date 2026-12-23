import { A, H2, P, ScenarioNote, SignupCta, Table, UL } from '../components/ArticleParts';
import { RbiAlertNote } from '@/content/components/RbiAlertNote';

export default function MultiAccountManagement() {
  return (
    <>
      <ScenarioNote>
        <strong>Illustrative scenario.</strong> The trader, accounts and numbers are hypothetical example data. This is not
        a real customer and not a performance claim.
      </ScenarioNote>

      <H2>The question</H2>
      <P>
        A trader runs a personal account and two prop-firm accounts with different rules and currencies. The question for
        the journal: <em>how do I see each account on its own, and all of them together, without mixing them up?</em>
      </P>

      <H2>The method</H2>
      <UL>
        <li>One journal account per real account, each with its own starting balance and currency.</li>
        <li>Rules attached to the account they belong to (a firm&apos;s loss limit applies to that firm&apos;s account only).</li>
        <li>Review per account first; use the combined view for habits (time of day, setups), not for money totals.</li>
        <li>Never add amounts in different currencies into one figure.</li>
      </UL>

      <H2>What to record</H2>
      <UL>
        <li>
          For each account: its currency, its starting balance, and every deposit, withdrawal or payout with its date,
          kept apart from the trades so that none of them is read as a trading result.
        </li>
        <li>
          For each trade: the account it was taken on. Importing each account&apos;s own broker or MetaTrader file into
          its own journal account settles this without typing (see{' '}
          <A to="/blog/importing-trades-from-broker">importing trades from your broker</A>).
        </li>
        <li>
          For a trade copied to two accounts: the same tag on both entries, so that the two results can be found as one
          decision.
        </li>
        <li>For each prop account: the firm&apos;s limits in the firm&apos;s own words, with the date you read them.</li>
      </UL>

      <H2>Example layout</H2>
      <Table
        caption="Hypothetical example data"
        head={['Account', 'Currency', 'Rules attached', 'Reviewed']}
        rows={[
          ['Personal', 'INR', 'Max 3 trades a day', 'Weekly'],
          ['Prop account A', 'USD', 'Firm daily and overall limits', 'Daily'],
          ['Prop account B', 'USD', 'Firm daily and overall limits', 'Daily'],
        ]}
      />
      <P>
        The prop accounts are reviewed daily because a firm&apos;s daily limit is judged every day. The personal account
        has no such limit, so a weekly review is enough. Prop account A and B stand for any two evaluation or funded
        accounts.
      </P>
      <P>
        Read each account in its own currency against its own rules. Across accounts, compare only what has no currency:
        win rate, the number of broken rules, and results in R. An{' '}
        <A to="/glossary/r-multiple">R-multiple</A> is the result divided by the money risked, so +1R on the rupee account
        and +1R on a dollar account mean the same thing. A rupee total added to a dollar total is a number in no currency.
      </P>
      <P>
        A trade copied to both prop accounts is one decision with two results. Count it once when you ask how good the
        setup is, and twice when you ask how much was at risk. Two accounts losing on the same trade on the same day is
        the case this layout is meant to show.
      </P>

      <H2>Turning it into a rule</H2>
      <P>
        Most rules stay with one account. The personal account&apos;s trade limit says nothing about the prop accounts,
        and a firm&apos;s loss limit is never averaged with another account&apos;s. A few rules cross accounts, and the
        combined view is where the need for them shows up. A trader might write &ldquo;a trade copied to both prop accounts
        carries half the usual risk on each&rdquo;, or &ldquo;after a losing day on any account, no size increase on the
        others&rdquo;.
      </P>

      <H2>Checking the rule later</H2>
      <P>
        Each week, list the broken rules per account with what each cost in that account&apos;s currency. Then open the
        combined view by date and look at the days with a broken rule. Did another account lose that day or the day
        before?
      </P>
      <UL>
        <li>
          If the breaks on one account cluster after losses on another, a loss on one account is changing how you trade
          the others. Tighten the cross-account rule.
        </li>
        <li>If the breaks are spread evenly, each account&apos;s rules can be judged on their own.</li>
      </UL>
      <P>
        Kept separate, a good week on one account cannot hide a rule break on another. TradeQut puts no limit on the
        number of trading accounts. See <A to="/blog/getting-started-tradequt">getting started</A>.
      </P>

      <RbiAlertNote listed={['MetaTrader']} />

      <SignupCta />
    </>
  );
}
