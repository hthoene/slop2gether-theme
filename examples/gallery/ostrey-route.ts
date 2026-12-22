import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import {
  keys,
  materials,
  menders,
  objectById,
  people,
  places,
  ways,
  type Selection,
} from './ostrey-collection';

export type Page = 'collection' | 'object' | 'people' | 'places' | 'years';
/** Every address keeps the selection, so a page always knows the way back to it. */
export type Route = { page: Page; id?: string; selection: Selection };

const root = '#ostrey';
const everything: Selection = { q: '' };

function known<Key extends string>(record: Record<Key, unknown>, value: string | null) {
  return keys(record).find((key) => key === value);
}

/** Returns undefined for addresses that belong to the page around the website. */
function parse(hash: string): Route | undefined {
  if (hash === '') return { page: 'collection', selection: everything };
  const [path, query = ''] = hash.split('?');
  const [start, name, detail] = path.split('/');
  if (start !== root) return;
  const params = new URLSearchParams(query);
  const selection = {
    q: params.get('q') ?? '',
    how: known(ways, params.get('how')),
    of: known(materials, params.get('of')),
    by: known(menders, params.get('by')),
  };
  if (name === 'people') return { page: name, id: known(people, detail ?? null), selection };
  if (name === 'places') return { page: name, id: known(places, detail ?? null), selection };
  if (name === 'years') return { page: name, selection };
  if (name && objectById.has(name)) return { page: 'object', id: name, selection };
  return { page: 'collection', selection };
}

export function address(path: string, selection: Selection = everything) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(selection)) if (value) params.set(name, value);
  const query = params.toString();
  return `${root}${path && `/${path}`}${query && `?${query}`}`;
}

const addressOf = ({ page, id, selection }: Route) =>
  address(
    page === 'object' ? id! : page === 'collection' ? '' : id ? `${page}/${id}` : page,
    selection,
  );

/** The reading position travels with the history entry and is measured from the website's edge. */
type Reading = { top: number; link?: { href: string; index: number } };

function readingHere(): Reading | undefined {
  return (history.state as { ostrey?: Reading } | null)?.ostrey;
}

function linksTo(website: HTMLElement, href: string) {
  return [...website.querySelectorAll<HTMLElement>(`a[href="${CSS.escape(href)}"]`)];
}

function remember(website: HTMLElement, route: Route, link?: Element | null) {
  const href = link?.getAttribute('href');
  const reading: Reading = {
    top: website.getBoundingClientRect().top,
    link: href
      ? { href, index: linksTo(website, href).indexOf(link as HTMLElement) }
      : readingHere()?.link,
  };
  // An address of the surrounding page would restart the website on the way back.
  history.replaceState({ ...history.state, ostrey: reading }, '', addressOf(route));
}

function focus(element: HTMLElement | null | undefined) {
  element?.focus({ preventScroll: true });
}

function resume(website: HTMLElement, { top, link }: Reading) {
  window.scrollBy({
    top: website.getBoundingClientRect().top - top,
    behavior: 'instant',
  });
  if (link) focus(linksTo(website, link.href)[link.index]);
}

function arrive(website: HTMLElement, route: Route, from: Route | undefined, returning: boolean) {
  const entry =
    returning && from?.id
      ? website.querySelector<HTMLElement>(`[data-object="${from.id}"] a`)
      : route.page !== 'object' && route.id
        ? document.getElementById(`ostrey-${route.id}`)
        : undefined;
  if (entry) {
    focus(entry);
    (entry.closest('li') ?? entry).scrollIntoView({ block: 'center', behavior: 'instant' });
    return;
  }
  website.scrollIntoView({ behavior: 'instant' });
  focus(website.querySelector<HTMLElement>('[data-title]'));
}

function useTitle(route: Route, title: string, embedded: boolean) {
  const [host] = useState(() => document.title);
  useEffect(() => {
    const own = !embedded || location.hash.startsWith(root);
    document.title = own ? title : host;
  }, [route, title, host, embedded]);
  useEffect(() => () => void (document.title = host), [host]);
}

function useRemembering(website: RefObject<HTMLElement | null>, current: RefObject<Route>) {
  useEffect(() => {
    let timer = 0;
    const save = () => {
      const here = parse(location.hash);
      // A link may already have changed the address before the new page is shown.
      if (!location.hash || !here || addressOf(here) !== addressOf(current.current)) return;
      remember(website.current!, current.current);
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(save, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [website, current]);
}

/** Replace the hash with your router. Keep the order: save the position, render, then restore. */
export function useRoute(titleOf: (route: Route) => string, embedded: boolean) {
  const website = useRef<HTMLDivElement>(null);
  const [route, setRoute] = useState<Route>(
    () => parse(location.hash) ?? { page: 'collection', selection: everything },
  );
  const current = useRef(route);
  const returning = useRef(false);
  useTitle(route, titleOf(route), embedded);
  useRemembering(website, current);

  function show(next: Route) {
    current.current = next;
    flushSync(() => setRoute(next));
  }

  useLayoutEffect(() => {
    function follow() {
      const next = parse(location.hash);
      const from = current.current;
      const back = returning.current;
      returning.current = false;
      if (!next) return setRoute({ ...from });
      show(next);
      const reading = readingHere();
      if (reading) resume(website.current!, reading);
      else if (from.page !== 'collection' || next.page !== 'collection') {
        arrive(website.current!, next, from, back);
      }
    }
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  // A reload or a shared link starts here, before the browser can find anything to scroll to.
  useEffect(() => {
    if (!location.hash.startsWith(root)) return;
    const reading = readingHere();
    if (reading) resume(website.current!, reading);
    else arrive(website.current!, current.current, undefined, false);
  }, []);

  return {
    website,
    route,
    /** Attach to the website so every link saves the position before the browser follows it. */
    leave(target: EventTarget) {
      const link = target instanceof Element ? target.closest('a') : null;
      if (!link?.getAttribute('href')?.startsWith(root)) return;
      returning.current = link.matches('.ostrey-return');
      remember(website.current!, current.current, link);
    },
    /** One search is one step back, however many letters it took to type. */
    search(q: string) {
      const { selection } = current.current;
      const next: Route = { page: 'collection', selection: { ...selection, q } };
      if (!selection.q && q) {
        remember(website.current!, current.current);
        history.pushState(null, '', addressOf(next));
      } else history.replaceState(history.state, '', addressOf(next));
      setRoute(next);
      current.current = next;
    },
    go(selection: Selection) {
      remember(website.current!, current.current);
      history.pushState(null, '', address('', selection));
      show({ page: 'collection', selection });
    },
  };
}
