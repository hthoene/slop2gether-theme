import {
  arrivalIssue,
  countNights,
  stayIssue,
} from '@slop2gether/theme/components/night-availability.mjs';
import { plural, roomById, type Extras, type RoomNights } from './slake-rooms';
import type { Route, useRoute, Visit } from './slake-route';

export type Draft = {
  name: string;
  email: string;
  arriving: string;
  message: string;
  extras: Extras;
};

export const emptyDraft: Draft = {
  name: '',
  email: '',
  arriving: '',
  message: '',
  extras: { breakfast: false, dog: false },
};

export type Sent = { visit: Visit; draft: Draft };

/** What every page of the website receives. */
export type PageProps = {
  route: Route;
  visit: Visit;
  nights: readonly RoomNights[];
  today: string;
  lastDay: string;
  /** First date in view on the availability page. It survives a look at another page. */
  view: string;
  setView: (date: string) => void;
  setVisit: ReturnType<typeof useRoute>['setVisit'];
  go: ReturnType<typeof useRoute>['go'];
  link: (page: Route['page'], room?: Route['room']) => string;
  draft: Draft;
  setDraft: (changes: Partial<Draft>) => void;
  sent?: Sent;
  send: () => void;
  headings: { title: 'h1' | 'h3'; section: 'h2' | 'h4' };
};

const dates = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export const dayText = (date: string) => dates.format(new Date(date)).replace(',', '');
export const stayText = ({ arrival, departure }: Visit) =>
  `${dayText(arrival)} to ${dayText(departure)}`;

export const nightsText = (visit: Visit) => plural(countNights(visit), 'night');
export const guestsText = ({ guests }: Visit) => plural(guests, 'guest');

export function tooSmall(room: { sleeps: number }, guests: number) {
  return guests > room.sleeps ? `Sleeps ${room.sleeps}, you are ${guests}` : undefined;
}

/** Whether a room suits the chosen dates and the number of guests. */
export function suits(room: RoomNights, visit: Visit) {
  if (tooSmall(room, visit.guests) || !visit.arrival) return false;
  return !(visit.departure ? stayIssue(room, visit) : arrivalIssue(room, visit.arrival));
}

/** The chosen room while it still suits the dates and guests. */
export function chosenRoom({ visit, nights }: Pick<PageProps, 'visit' | 'nights'>) {
  const room = nights.find(({ id }) => id === visit.unit);
  return room && visit.departure && suits(room, visit) ? room : undefined;
}

export function titleOf({ page, room }: Route) {
  const names = {
    home: 'Slakehithe Mill, five rooms in a tide mill',
    rooms: 'Compare the five rooms',
    room: roomById(room)?.name ?? '',
    availability: 'Free nights and prices',
    request: 'Request a stay',
    requested: 'Your request',
    journey: 'Getting there',
    rules: 'Good to know',
  };
  return page === 'home' ? names.home : `${names[page]} · Slakehithe Mill`;
}
