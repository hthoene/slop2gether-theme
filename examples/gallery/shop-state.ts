import { useEffect, useRef, useState } from 'react';
import { brooms, describe, sameChoice, type Choice, type Delivery, type Line } from './shop-brooms';
import {
  emptyContent,
  followShop,
  loadShop,
  newId,
  saveShop,
  type Content,
  type Details,
  type Row,
} from './shop-storage';

const prefix = '#marlpit-';
export const shopLink = (view: string) => prefix + view;

export type Order = { lines: readonly Line[]; delivery: Delivery; details: Details };

function viewFromHash(current: string) {
  const { hash } = window.location;
  if (hash.startsWith(prefix)) return hash.slice(prefix.length);
  return hash === '' || hash.startsWith('#example-') ? 'range' : current;
}

function useView() {
  const [view, setView] = useState(() => viewFromHash('range'));
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(view);

  // Keep one listener so a host page that rerenders on the same event cannot detach it.
  useEffect(() => {
    const follow = () => setView(viewFromHash);
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  useEffect(() => {
    if (previous.current === view) return;
    const origin =
      view === 'range' &&
      document.querySelector(`.marlpit-range a[href="${shopLink(previous.current)}"]`);
    previous.current = view;
    if (origin instanceof HTMLElement) {
      origin.focus({ preventScroll: true });
      origin.closest('tr')?.scrollIntoView({ block: 'center' });
      return;
    }
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest('.marlpit')?.scrollIntoView();
  }, [view]);

  return { view, heading };
}

const plural = (quantity: number, name: string) => (quantity > 1 ? `${quantity} × ${name}` : name);

function useContent() {
  const [initial] = useState(loadShop);
  const [content, setContent] = useState(initial.content);
  const [problems, setProblems] = useState(initial.problems);
  const stored = useRef(content);

  useEffect(() => {
    if (stored.current === content) return;
    stored.current = content;
    saveShop(content);
  }, [content]);

  // Brooms added in one tab also appear in the basket of another.
  useEffect(
    () =>
      followShop((next) => {
        stored.current = next;
        setContent(next);
      }),
    [],
  );

  return {
    ...content,
    update: (changes: Partial<Content>) => setContent((current) => ({ ...current, ...changes })),
    problems,
    dismissProblems() {
      setProblems([]);
      saveShop(content);
    },
    clear() {
      setProblems([]);
      setContent(emptyContent);
    },
  };
}

export function useShop() {
  const { update, clear, ...content } = useContent();
  const { rows, delivery, details } = content;
  const [message, setMessage] = useState({ open: false, text: '' });
  const [order, setOrder] = useState<Order>();
  const navigation = useView();
  const { view } = navigation;
  const lines = rows.filter(({ removed }) => !removed);

  const [shownView, setShownView] = useState(view);
  if (shownView !== view) {
    setShownView(view);
    setMessage({ ...message, open: false });
    if (lines.length < rows.length) update({ rows: lines });
  }

  const edit = (id: string, changes: Partial<Row>) =>
    update({ rows: rows.map((row) => (row.id === id ? { ...row, ...changes } : row)) });

  function add(choice: Choice, quantity: number) {
    const { broom } = choice;
    const existing = lines.find((line) => sameChoice(line, choice));
    const before = existing?.quantity ?? 0;
    const total = Math.min(broom.ready, before + quantity);
    if (existing) edit(existing.id, { quantity: total });
    else update({ rows: [...rows, { ...choice, id: newId(), quantity: total }] });
    const added = `${plural(total - before, broom.name)}, ${describe(choice)}, added.`;
    const limit = `${broom.ready} is the most we can send of this one.`;
    const capped = total < before + quantity;
    setMessage({
      open: true,
      text:
        total === before
          ? `Already in your basket. ${limit}`
          : capped
            ? `${added} ${limit}`
            : added,
    });
  }

  function place() {
    setOrder({ lines, delivery, details });
    clear();
    window.location.replace(shopLink('placed'));
  }

  return {
    ...navigation,
    ...content,
    broom: brooms.find(({ id }) => id === view),
    lines,
    add,
    edit,
    setDelivery: (value: Delivery) => update({ delivery: value }),
    editDetails: (changes: Partial<Details>) => update({ details: { ...details, ...changes } }),
    order,
    place,
    toast: {
      open: message.open,
      onDismiss: () => setMessage((current) => ({ ...current, open: false })),
      children: message.text,
    },
  };
}

export type Shop = ReturnType<typeof useShop>;
export type ViewProps = { shop: Shop; embedded: boolean };
export const headings = (embedded: boolean) =>
  embedded ? ({ title: 'h3', section: 'h4' } as const) : ({ title: 'h1', section: 'h2' } as const);
