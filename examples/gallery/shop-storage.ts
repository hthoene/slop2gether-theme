import {
  brooms,
  describe,
  handles,
  sameChoice,
  type Broom,
  type Delivery,
  type Line,
} from './shop-brooms';

const storageKey = 's2g-gallery-marlpit-brooms-v1';

export const emptyDetails = { name: '', email: '', street: '', town: '', postcode: '' };
export type Details = typeof emptyDetails;
export type Row = Line & { removed?: boolean };
export type Content = { rows: readonly Row[]; delivery: Delivery; details: Details };
export type Problem = { broom?: Broom; text: string };

export const emptyContent: Content = { rows: [], delivery: 'post', details: emptyDetails };

let lastId = 0;
export const newId = () => `line-${++lastId}`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function loadLine(item: unknown, problems: Problem[]): Line | undefined {
  const saved = isRecord(item) ? item : {};
  const broom = brooms.find(({ id }) => id === saved.broom);
  if (!broom) {
    problems.push({ text: 'At least one saved broom was removed. It is no longer in our range.' });
    return undefined;
  }
  const width = broom.widths.find(({ cm }) => cm === saved.width);
  const handle = broom.handles
    ? handles.find(({ value }) => value === saved.handle)?.value
    : 'none';
  const { quantity } = saved;
  if (!width || !handle || typeof quantity !== 'number' || !(quantity >= 1)) {
    problems.push({ broom, text: 'removed, as we could not read the size, handle or quantity.' });
    return undefined;
  }
  const line = { id: newId(), broom, width: width.cm, handle, quantity: Math.floor(quantity) };
  const reason = width.reason ?? broom.unavailableHandles?.[handle];
  if (!reason) return line;
  problems.push({ broom, text: `${describe(line)}, removed. ${reason}` });
  return undefined;
}

function loadRows(items: readonly unknown[], problems: Problem[]) {
  const rows: Line[] = [];
  for (const item of items) {
    const line = loadLine(item, problems);
    if (!line) continue;
    const twin = rows.find((row) => sameChoice(row, line));
    const target = twin ?? line;
    if (twin) twin.quantity += line.quantity;
    else rows.push(line);
    const { broom } = target;
    if (target.quantity <= broom.ready) continue;
    target.quantity = broom.ready;
    problems.push({
      broom,
      text: `${describe(target)}, lowered to ${broom.ready}, the most we can send.`,
    });
  }
  return rows;
}

function loadDetails(saved: unknown) {
  const details = { ...emptyDetails };
  let complete = isRecord(saved);
  for (const field of Object.keys(details) as (keyof Details)[]) {
    const value = isRecord(saved) ? saved[field] : undefined;
    if (typeof value === 'string') details[field] = value;
    else complete = false;
  }
  return { details, complete };
}

function parse(text: string | null): { content: Content; problems: Problem[] } {
  if (text === null) return { content: emptyContent, problems: [] };
  let saved: unknown;
  try {
    saved = JSON.parse(text);
  } catch {
    // Damaged text gets the same message as an unexpected structure.
  }
  if (!isRecord(saved) || !Array.isArray(saved.lines)) {
    return {
      content: emptyContent,
      problems: [{ text: 'We could not read your saved basket. Please add your brooms again.' }],
    };
  }
  const problems: Problem[] = [];
  const rows = loadRows(saved.lines, problems);
  const { details, complete } = loadDetails(saved.details);
  const { delivery } = saved;
  const known = delivery === 'post' || delivery === 'collect';
  if (!complete || !known) {
    problems.push({ text: 'Some delivery details are missing. Please check them.' });
  }
  const unique = problems.filter(
    ({ broom, text }, index) =>
      problems.findIndex((other) => other.broom === broom && other.text === text) === index,
  );
  return { content: { rows, delivery: known ? delivery : 'post', details }, problems: unique };
}

export function loadShop() {
  try {
    return parse(localStorage.getItem(storageKey));
  } catch {
    // The shop also works in memory when the browser blocks storage.
    return parse(null);
  }
}

export function saveShop({ rows, delivery, details }: Content) {
  const lines = rows
    .filter(({ removed }) => !removed)
    .map(({ broom, width, handle, quantity }) => ({ broom: broom.id, width, handle, quantity }));
  const empty = !lines.length && delivery === 'post' && !Object.values(details).some(Boolean);
  try {
    if (empty) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, JSON.stringify({ lines, delivery, details }));
  } catch {
    // Keep the order in memory when the browser blocks storage or runs out of space.
  }
}

export function followShop(onChange: (content: Content) => void) {
  function follow(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange(loadShop().content);
  }
  window.addEventListener('storage', follow);
  return () => window.removeEventListener('storage', follow);
}

export function resetShop() {
  saveShop(emptyContent);
  if (window.location.hash.startsWith('#marlpit-')) {
    window.history.replaceState(window.history.state, '', '#example-online-shop');
  }
}
