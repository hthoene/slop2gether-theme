import { useEffect, useRef, useState } from 'react';
import { brooms, describe, sameChoice, type Choice, type Delivery, type Line } from './shop-brooms';

const prefix = '#marlpit-';
export const shopLink = (view: string) => prefix + view;

export const emptyDetails = { name: '', email: '', street: '', town: '', postcode: '' };
export type Details = typeof emptyDetails;
export type Order = { lines: readonly Line[]; delivery: Delivery; details: Details };

type Message = { open: boolean; text: string; undo?: readonly Line[] };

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

export function useShop() {
  const [lines, setLines] = useState<readonly Line[]>([]);
  const [message, setMessage] = useState<Message>({ open: false, text: '' });
  const [delivery, setDelivery] = useState<Delivery>('post');
  const [details, setDetails] = useState(emptyDetails);
  const [order, setOrder] = useState<Order>();
  const nextId = useRef(0);
  const navigation = useView();
  const { view } = navigation;

  useEffect(() => {
    setMessage((current) => (current.undo ? current : { ...current, open: false }));
  }, [view]);

  function add(choice: Choice, quantity: number) {
    const { broom } = choice;
    const existing = lines.find((line) => sameChoice(line, choice));
    const before = existing?.quantity ?? 0;
    const total = Math.min(broom.ready, before + quantity);
    nextId.current += 1;
    setLines(
      existing
        ? lines.map((line) => (line === existing ? { ...line, quantity: total } : line))
        : [...lines, { ...choice, id: `line-${nextId.current}`, quantity: total }],
    );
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

  function change(id: string, changes: Partial<Choice>) {
    const line = lines.find((item) => item.id === id)!;
    const changed = { ...line, ...changes };
    const twin = lines.find((item) => item.id !== id && sameChoice(item, changed));
    const quantity = Math.min(line.broom.ready, line.quantity + (twin?.quantity ?? 0));
    setLines(
      lines
        .filter((item) => item !== twin)
        .map((item) => (item === line ? { ...changed, quantity } : item)),
    );
    setMessage(
      twin
        ? {
            open: true,
            text: `Same size already in your basket. Now ${quantity} on one line.`,
            undo: lines,
          }
        : { ...message, open: false },
    );
  }

  function setQuantity(id: string, quantity: number) {
    setLines(lines.map((line) => (line.id === id ? { ...line, quantity } : line)));
    setMessage({ ...message, open: false });
  }

  function remove(id: string) {
    const line = lines.find((item) => item.id === id)!;
    setLines(lines.filter((item) => item !== line));
    setMessage({ open: true, text: `${line.broom.name} removed.`, undo: lines });
  }

  function place() {
    setOrder({ lines, delivery, details });
    setLines([]);
    setMessage({ open: false, text: '' });
    window.location.replace(shopLink('placed'));
  }

  return {
    ...navigation,
    broom: brooms.find(({ id }) => id === view),
    lines,
    add,
    change,
    setQuantity,
    remove,
    delivery,
    setDelivery,
    details,
    editDetails: (changes: Partial<Details>) => setDetails({ ...details, ...changes }),
    order,
    place,
    toast: {
      open: message.open,
      onDismiss: () => setMessage((current) => ({ ...current, open: false })),
      children: message.text,
      action: message.undo && { label: 'Undo', onClick: () => setLines(message.undo!) },
    },
  };
}

export type Shop = ReturnType<typeof useShop>;
export type ViewProps = { shop: Shop; embedded: boolean };
export const headings = (embedded: boolean) =>
  embedded ? ({ title: 'h3', section: 'h4' } as const) : ({ title: 'h1', section: 'h2' } as const);
