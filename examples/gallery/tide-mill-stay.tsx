import { useMemo, useState } from 'react';
import { SiteFooter, SiteHeader, TextLink } from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import { addDays } from '@slop2gether/theme/components/night-availability.mjs';
import { Availability } from './slake-availability';
import { Home } from './slake-home';
import { Journey } from './slake-journey';
import { Requested, RequestStay } from './slake-request';
import { RoomPage, Rooms } from './slake-room-pages';
import { costs, loadNights, price, total } from './slake-rooms';
import { address, noStay, useRoute, type Page } from './slake-route';
import { Rules } from './slake-rules';
import { slakeStyles } from './slake-styles';
import {
  chosenRoom,
  emptyDraft,
  guestsText,
  stayText,
  titleOf,
  type Draft,
  type PageProps,
  type Sent,
} from './slake-visit';

const pages = {
  home: Home,
  rooms: Rooms,
  room: RoomPage,
  availability: Availability,
  request: RequestStay,
  requested: Requested,
  journey: Journey,
  rules: Rules,
};

const navigation: [Page, label: string][] = [
  ['rooms', 'Rooms'],
  ['availability', 'Nights and prices'],
  ['journey', 'Getting there'],
  ['rules', 'Good to know'],
];

/** The chosen dates stay in sight on every page that does not show them itself. */
function ChosenStay(page: PageProps) {
  const { visit, route, link } = page;
  if (!visit.departure || ['availability', 'request', 'requested'].includes(route.page)) {
    return null;
  }
  const room = chosenRoom(page);
  return (
    <aside className="slake-stay" aria-label="Your dates">
      <p>
        <strong>{stayText(visit)}</strong>, {guestsText(visit)}
        {room && `, ${room.name}, ${price(total(costs(room, visit, visit.guests)))}`}
      </p>
      <TextLink href={link('availability')}>{room ? 'Change' : 'See rooms and totals'}</TextLink>
      {room && <TextLink href={link('request')}>Request</TextLink>}
    </aside>
  );
}

const brand = (
  <span className="slake-brand">
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        d="M14 2v24M2 14h24M5.5 5.5l17 17M22.5 5.5l-17 17"
      />
      <circle cx="14" cy="14" r="8" stroke="currentColor" strokeWidth="1.8" />
    </svg>
    Slakehithe Mill
  </span>
);

export function TideMillStay({ embedded = false }: { embedded?: boolean }) {
  const [today] = useState(() => localCalendarDate());
  const lastDay = addDays(today, 180);
  const nights = useMemo(() => loadNights(today, lastDay), [today, lastDay]);
  const [draft, setDraft] = useState(emptyDraft);
  const [sent, setSent] = useState<Sent>();
  const { website, route, visit, leave, setVisit, go } = useRoute(today, embedded, titleOf);
  const [view, setView] = useState(visit.arrival ? addDays(visit.arrival, -1) : today);
  const [shown, setShown] = useState({ arrival: visit.arrival, page: route.page });
  // Dates chosen elsewhere, such as a weekend on the home page, move the plan to them.
  if (shown.arrival !== visit.arrival || shown.page !== route.page) {
    setShown({ arrival: visit.arrival, page: route.page });
    if (visit.arrival && shown.arrival !== visit.arrival && shown.page !== 'availability') {
      setView(addDays(visit.arrival, -1));
    }
  }

  const page: PageProps = {
    route,
    visit,
    nights,
    today,
    lastDay,
    view: view < today ? today : view,
    setView,
    setVisit,
    go,
    link: (name, room) => address({ page: name, room }, visit),
    draft,
    setDraft: (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes })),
    sent,
    send() {
      setSent({ visit, draft });
      setDraft(emptyDraft);
      setVisit(noStay);
      go({ page: 'requested' });
    },
    headings: embedded ? { title: 'h3', section: 'h4' } : { title: 'h1', section: 'h2' },
  };
  const View = pages[route.page];
  const Content = embedded ? 'div' : 'main';
  return (
    <div ref={website} className="slake" onClickCapture={(event) => leave(event.target)}>
      <style>{slakeStyles}</style>
      <SiteHeader
        brand={{ href: page.link('home'), label: brand }}
        navigationLabel="Slakehithe Mill"
        links={navigation.map(([name, label]) => ({
          href: page.link(name),
          label,
          'aria-current':
            name === route.page || (name === 'rooms' && route.page === 'room') ? 'page' : undefined,
        }))}
      />
      <ChosenStay {...page} />
      <Content className="slake-page">
        <View key={route.room ?? route.page} {...page} />
      </Content>
      <SiteFooter navigationLabel="Slakehithe Mill" groups={[]}>
        Slakehithe Mill, its tides, bookings and prices are invented. This example sends nothing.
      </SiteFooter>
    </div>
  );
}
