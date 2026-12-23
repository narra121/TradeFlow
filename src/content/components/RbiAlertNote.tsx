import { A, Callout, P } from './ArticleParts';

/** Entries on RBI's Alert List that tradequt.com names; name one only on a page that already names it (SEO-RUNBOOK section 7). */
type Listed = 'FTMO' | 'MetaTrader';

const LISTED: Record<Listed, string> = {
  FTMO: 'FTMO',
  MetaTrader: 'the MetaTrader 4 and MetaTrader 5 websites',
};

const ALERT_LIST_URL = 'https://rbi.org.in/scripts/bs_viewcontent.aspx?Id=4235';

export const RBI_SOURCES = [
  { label: 'RBI: Alert List of unauthorised forex platforms (updated 19 November 2025)', url: ALERT_LIST_URL, checked: '2026-12-06' },
  {
    label: 'RBI press release: Alert List of entities not authorised to deal in forex (7 September 2022)',
    url: 'https://www.rbi.org.in/commonman/english/scripts/PressReleases.aspx?Id=3368',
    checked: '2026-12-06',
  },
];

/** The India note for forex, MetaTrader and prop-firm pages. The list date below must match the list read on the date in RBI_SOURCES. */
export function RbiAlertNote({ listed = [], callout = false }: { listed?: Listed[]; callout?: boolean }) {
  const names = listed.map((l) => LISTED[l]).join(' and ');
  const text = (
    <>
      The Reserve Bank of India publishes an <A to={ALERT_LIST_URL}>Alert List</A> of entities that are not authorised to
      deal in forex under FEMA or to run a forex electronic trading platform.
      {names && ` The list, updated 19 November 2025, includes ${names}.`} RBI says the list is not exhaustive, so an entity
      missing from it should not be assumed to be authorised. It also says that residents who trade forex on electronic
      trading platforms it has not authorised are liable to legal action under FEMA. Check RBI&apos;s current list before you
      open an account with a broker or a prop firm. TradeQut recommends no firm or broker.
    </>
  );
  return (
    <div data-shared-note="rbi-alert-list">
      {callout ? <Callout title="If you trade from India">{text}</Callout> : <P>If you trade from India: {text}</P>}
    </div>
  );
}
