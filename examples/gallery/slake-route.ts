import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
import type { StayChoice } from '@slop2gether/react';
import { roomById, type RoomId } from './slake-rooms';

const root = '#slakehithe';
const paths = {
  home: '',
  rooms: '/rooms',
  room: '/rooms/',
  availability: '/availability',
  request: '/request',
  requested: '/requested',
  journey: '/getting-there',
  rules: '/good-to-know',
} as const;

export type Page = keyof typeof paths;
/** Dates and guests belong to the visit. Every address carries them. */
export type Visit = StayChoice & { guests: number };
export type Route = { page: Page; room?: RoomId };

export const noStay: StayChoice = { arrival: '', departure: '' };

export function address({ page, room }: Route, visit: Visit) {
  const query = new URLSearchParams();
  if (visit.arrival) query.set('from', visit.arrival);
  if (visit.departure) query.set('to', visit.departure);
  if (visit.unit) query.set('room', visit.unit);
  if (visit.guests !== 2) query.set('guests', String(visit.guests));
  const text = query.toString();
  return `${root}${paths[page]}${page === 'room' ? room : ''}${text && `?${text}`}`;
}

/** Returns undefined for addresses that belong to the page around the website. */
function parse(hash: string, today: string): { route: Route; visit: Visit } | undefined {
  const [path, query = ''] = hash.split('?');
  if (hash && path !== root && !path.startsWith(`${root}/`)) return;
  const params = new URLSearchParams(query);
  const date = (name: string) => {
    const value = params.get(name) ?? '';
    return isCalendarDate(value) && value >= today ? value : '';
  };
  const arrival = date('from');
  const departure = arrival && date('to') > arrival ? date('to') : '';
  const guests = Number(params.get('guests') ?? 2);
  const visit = {
    arrival,
    departure,
    unit: departure ? roomById(params.get('room') ?? '')?.id : undefined,
    guests: [1, 2, 3, 4].includes(guests) ? guests : 2,
  };
  const rest = path.slice(root.length);
  const room = roomById(rest.slice(paths.room.length));
  if (rest.startsWith(paths.room) && room) return { route: { page: 'room', room: room.id }, visit };
  const page = (Object.keys(paths) as Page[]).find((key) => key !== 'room' && paths[key] === rest);
  return { route: { page: page ?? 'home' }, visit };
}

type Entry = { top: number };
const entryHere = () => (history.state as { slakehithe?: Entry } | null)?.slakehithe;

function useTitle(title: string, embedded: boolean) {
  const [host] = useState(() => document.title);
  useEffect(() => {
    if (!embedded || location.hash.startsWith(root)) document.title = title;
    return () => void (document.title = host);
  }, [title, host, embedded]);
}

/** Replace the hash with your router. Keep the order: save the position, render, then restore. */
export function useRoute(today: string, embedded: boolean, titleOf: (route: Route) => string) {
  const website = useRef<HTMLDivElement>(null);
  const [state, setState] = useState(
    () =>
      parse(location.hash, today) ?? {
        route: { page: 'home' } as Route,
        visit: { ...noStay, guests: 2 },
      },
  );
  const current = useRef(state);
  useTitle(titleOf(state.route), embedded);

  function show(next: typeof state) {
    current.current = next;
    flushSync(() => setState(next));
  }

  function remember() {
    const top = website.current!.getBoundingClientRect().top;
    const { route, visit } = current.current;
    history.replaceState({ ...history.state, slakehithe: { top } }, '', address(route, visit));
  }

  useLayoutEffect(() => {
    function follow() {
      const next = parse(location.hash, today);
      if (!next) return;
      const entry = entryHere();
      if (!entry) {
        show(next);
        website.current!.scrollIntoView({ behavior: 'instant' });
        website.current!.querySelector<HTMLElement>('[data-title]')?.focus({ preventScroll: true });
        // Marks the entry as seen, so Back and Forward keep later changes to the dates.
        remember();
        return;
      }
      // Going back must not undo the dates chosen since then.
      const { visit } = current.current;
      show({ route: next.route, visit });
      history.replaceState(history.state, '', address(next.route, visit));
      const top = website.current!.getBoundingClientRect().top - entry.top;
      window.scrollBy({ top, behavior: 'instant' });
    }
    // Back and Forward leave a page without a click, so the position is also saved while reading.
    let timer = 0;
    function onScroll() {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const { route } = current.current;
        const here = location.hash.startsWith(root) && parse(location.hash, today)?.route;
        if (here && here.page === route.page && here.room === route.room) remember();
      }, 150);
    }
    window.addEventListener('hashchange', follow);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('hashchange', follow);
      window.removeEventListener('scroll', onScroll);
    };
  }, [today]);

  // A shared link opens at the website, not at the top of the page around it.
  useEffect(() => {
    if (embedded && location.hash.startsWith(root)) website.current!.scrollIntoView();
  }, [embedded]);

  return {
    website,
    ...state,
    /** Attach to the website so every link saves the position before the browser follows it. */
    leave(target: EventTarget) {
      const link = target instanceof Element ? target.closest('a') : null;
      if (link?.getAttribute('href')?.startsWith(root)) remember();
    },
    setVisit(changes: Partial<Visit>) {
      const { route, visit } = current.current;
      const next = { route, visit: { ...visit, ...changes } };
      current.current = next;
      setState(next);
      history.replaceState(history.state, '', address(route, next.visit));
    },
    go(route: Route) {
      remember();
      location.hash = address(route, current.current.visit);
    },
  };
}
