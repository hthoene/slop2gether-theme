import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { address, root } from './tally-address';
import { desks, writers, type Desk, type Writer } from './tally-people';
import { editions, storyById } from './tally-stories';

export type Selection = { q: string; desk?: Desk };
export type Route =
  | { page: 'front'; date: string }
  | { page: 'desk'; id: Desk }
  | { page: 'story'; id: string; part?: string }
  | { page: 'writer'; id: Writer }
  | { page: 'archive'; selection: Selection }
  | { page: 'corrections' };

const today = { page: 'front', date: editions[0].date } satisfies Route;

function oneOf<Key extends string>(record: Record<Key, unknown>, value?: string | null) {
  return (Object.keys(record) as Key[]).find((key) => key === value);
}

export function archiveAddress({ q, desk }: Selection) {
  const query = new URLSearchParams({ ...(q && { q }), ...(desk && { desk }) }).toString();
  return address(`archive${query && `?${query}`}`);
}

export const frontAddress = (date: string) => address(date === editions[0].date ? '' : date);

/** Returns undefined for addresses that belong to the page around the website. */
function parse(hash: string): Route | undefined {
  if (hash === '') return today;
  const [path, query = ''] = hash.split('?');
  const [start, name = '', detail] = path.split('/');
  if (start !== root) return;
  if (name === 'archive') {
    const params = new URLSearchParams(query);
    const desk = oneOf(desks, params.get('desk'));
    return { page: 'archive', selection: { q: params.get('q') ?? '', desk } };
  }
  if (name === 'corrections') return { page: 'corrections' };
  const desk = oneOf(desks, name);
  if (desk) return { page: 'desk', id: desk };
  const writer = name === 'by' && oneOf(writers, detail);
  if (writer) return { page: 'writer', id: writer };
  if (storyById.has(name)) return { page: 'story', id: name, part: detail };
  return { page: 'front', date: editions.find(({ date }) => date === name)?.date ?? today.date };
}

function addressOf(route: Route) {
  if (route.page === 'front') return frontAddress(route.date);
  if (route.page === 'archive') return archiveAddress(route.selection);
  if (route.page === 'corrections') return address('corrections');
  if (route.page === 'writer') return address(`by/${route.id}`);
  const part = route.page === 'story' && route.part;
  return address(part ? `${route.id}/${part}` : route.id);
}

/** The reading position travels with the history entry and is measured from the website's edge. */
type Reading = { top: number; link?: { href: string; index: number } };

function readingHere(): Reading | undefined {
  return (history.state as { tally?: Reading } | null)?.tally;
}

function linksTo(website: HTMLElement, href: string) {
  return [...website.querySelectorAll<HTMLElement>(`a[href="${CSS.escape(href)}"]`)];
}

function remember(website: HTMLElement, link?: Element | null) {
  const href = link?.getAttribute('href');
  const reading: Reading = {
    top: website.getBoundingClientRect().top,
    link: href
      ? { href, index: linksTo(website, href).indexOf(link as HTMLElement) }
      : readingHere()?.link,
  };
  history.replaceState({ ...history.state, tally: reading }, '');
}

function resume(website: HTMLElement, { top, link }: Reading) {
  if (link) linksTo(website, link.href)[link.index]?.focus({ preventScroll: true });
  window.scrollBy({ top: website.getBoundingClientRect().top - top, behavior: 'instant' });
}

function arrive(website: HTMLElement, route: Route) {
  const part =
    route.page === 'story' &&
    route.part &&
    website.querySelector<HTMLElement>(
      `[data-entry="${CSS.escape(route.part)}"], #tally-${CSS.escape(route.part)}`,
    );
  const target = part || website.querySelector<HTMLElement>('[data-title]');
  target?.focus({ preventScroll: true });
  (part || website).scrollIntoView({ block: 'start', behavior: 'instant' });
}

function useTitle(route: Route, title: string, embedded: boolean) {
  const [host] = useState(() => document.title);
  useEffect(() => {
    document.title = !embedded || location.hash.startsWith(root) ? title : host;
  }, [route, title, host, embedded]);
  useEffect(() => () => void (document.title = host), [host]);
}

function useRemembering(website: RefObject<HTMLElement | null>) {
  const shown = useRef(location.hash);
  useEffect(() => {
    let timer = 0;
    // A link may already have changed the address before the new page is shown.
    const save = () => {
      if (shown.current === location.hash && shown.current.startsWith(root)) {
        remember(website.current!);
      }
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(save, 150);
    };
    const onChange = () => {
      clearTimeout(timer);
      shown.current = location.hash;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onChange);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onChange);
    };
  }, [website]);
  return shown;
}

/** Replace the hash with your router. Keep the order: save the position, render, then restore. */
export function useRoute(titleOf: (route: Route) => string, embedded: boolean) {
  const website = useRef<HTMLDivElement>(null);
  const [route, setRoute] = useState<Route>(() => parse(location.hash) ?? today);
  useTitle(route, titleOf(route), embedded);
  const shown = useRemembering(website);

  useLayoutEffect(() => {
    function follow() {
      const next = parse(location.hash);
      if (!next) return setRoute((current) => ({ ...current }));
      flushSync(() => setRoute(next));
      const reading = readingHere();
      if (reading) resume(website.current!, reading);
      else if (location.hash) arrive(website.current!, next);
    }
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  // A reload or a shared link starts here, before the browser can find anything to scroll to.
  useEffect(() => {
    const first = location.hash.startsWith(root) && parse(location.hash);
    if (!first) return;
    const reading = readingHere();
    function place() {
      if (!website.current) return;
      if (reading) resume(website.current, reading);
      else arrive(website.current, first as Route);
    }
    place();
    // Text takes another height once the font is there. Leave readers alone who already moved on.
    const { scrollY } = window;
    const frame = requestAnimationFrame(async () => {
      await document.fonts.ready;
      if (window.scrollY === scrollY) place();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return {
    website,
    route,
    /** Attach to the website so every link saves the position before the browser follows it. */
    leave(target: EventTarget) {
      const link = target instanceof Element ? target.closest('a') : null;
      if (link?.getAttribute('href')?.startsWith(root)) {
        // An address of the surrounding page would keep Back from returning here.
        if (!location.hash.startsWith(root)) history.replaceState(null, '', addressOf(route));
        remember(website.current!, link);
      }
    },
    /** One search is one step back, however many letters it took to type. */
    search(selection: Selection) {
      const starts = route.page === 'archive' && !route.selection.q && selection.q;
      if (starts) remember(website.current!);
      history[starts ? 'pushState' : 'replaceState'](null, '', archiveAddress(selection));
      shown.current = location.hash;
      setRoute({ page: 'archive', selection });
    },
  };
}
