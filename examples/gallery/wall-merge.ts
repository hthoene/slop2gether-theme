import type { ConflictChoices, SyncState } from '@slop2gether/react';
import {
  inSharedBook,
  me,
  placeOf,
  widthOf,
  type Book,
  type Decision,
  type Entry,
  type Gap,
  type Server,
  type Version,
} from './wall-book';

/** The parts of a gap that people can change independently. */
export const parts = [
  { id: 'place', label: 'Place', read: placeOf },
  { id: 'width', label: 'Width', read: widthOf },
  { id: 'state', label: 'State', read: (gap: Gap) => gap.state },
  { id: 'note', label: 'Note', read: (gap: Gap) => gap.note },
  { id: 'picture', label: 'Picture', read: (gap: Gap) => gap.picture ?? '' },
] as const;

type PartId = (typeof parts)[number]['id'];

function take(target: Gap, source: Gap, part: PartId): Gap {
  if (part === 'place') return { ...target, wall: source.wall, metres: source.metres };
  return { ...target, [part]: source[part] };
}

export function changedParts(before: Gap, after: Gap) {
  return parts.filter(({ read }) => read(before) !== read(after));
}

/** Parts that both sides changed since the base, each to something else. */
export function clashes(base: Gap | null | undefined, mine: Gap, theirs: Gap) {
  return changedParts(mine, theirs).filter(
    ({ read }) => !base || (read(mine) !== read(base) && read(theirs) !== read(base)),
  );
}

function combine(base: Gap | null | undefined, mine: Gap, theirs: Gap, choices: ConflictChoices) {
  let result = theirs;
  for (const { id, read } of parts) {
    const untouched = base && read(mine) === read(base);
    if (untouched || choices[id] === 'theirs') continue;
    result = take(result, mine, id);
    if (id === 'note' && choices.note === 'both') result.note = `${mine.note}\n${theirs.note}`;
  }
  return result;
}

export function decide({ gap, base, conflict }: Entry, choices: ConflictChoices) {
  const { theirs } = conflict!;
  if (gap && theirs.gap) return combine(base?.gap, gap, theirs.gap, choices);
  return Object.values(choices)[0] === 'mine' ? gap : theirs.gap;
}

export function sameGap(a: Gap | null, b: Gap | null) {
  return a && b ? !changedParts(a, b).length : a === b;
}

export function syncState(entry: Entry, sending?: string): SyncState {
  if (entry.conflict) return 'conflict';
  if (entry.error) return 'failed';
  if (entry.id === sending) return 'sending';
  return entry.change ? 'local' : 'synced';
}

export function queue(book: Book) {
  return book.entries
    .filter(({ change, conflict, error }) => change && !conflict && !error)
    .sort((a, b) => a.change!.order - b.change!.order);
}

export function putEntry(book: Book, entry: Entry): Book {
  const known = book.entries.some(({ id }) => id === entry.id);
  const entries = known
    ? book.entries.map((item) => (item.id === entry.id ? entry : item))
    : [...book.entries, entry];
  return { ...book, entries };
}

export function dropEntry(book: Book, id: string): Book {
  return { ...book, entries: book.entries.filter((entry) => entry.id !== id) };
}

/** Records a change on this phone. An entry that already waits keeps its turn. */
export function changeEntry(book: Book, entry: Entry, gap: Gap | null, now = Date.now()): Book {
  if (!gap && !entry.base && !entry.change?.maybeReceived) return dropEntry(book, entry.id);
  const order = entry.change?.order ?? book.order + 1;
  const { maybeReceived } = entry.change ?? {};
  const change = { order, at: now, ...(maybeReceived && { maybeReceived }) };
  const next: Entry = { id: entry.id, gap, base: entry.base, change };
  return putEntry({ ...book, order: Math.max(order, book.order) }, next);
}

type Outcome = { server: Server; entry: Entry; received: boolean };

/** What the shared book answers. It never replaces a version that this phone has not seen. */
export function send(server: Server, entry: Entry, now = Date.now()): Outcome {
  const { id, base } = entry;
  const current = server[id] as Version | undefined;
  const mine = entry.gap;
  const seen = !current || current.by === me || current.rev === base?.rev;
  const theirs = current?.gap ?? null;
  const bothDeleted = !mine && !theirs;
  const clash = !mine || !theirs || clashes(base?.gap, mine, theirs).length > 0;
  if (!seen && !bothDeleted && clash) {
    return {
      server,
      received: false,
      entry: { ...entry, conflict: { theirs: current, choices: {} } },
    };
  }
  let gap = mine;
  let combined: Entry['combined'];
  if (!seen && mine && theirs) {
    gap = combine(base?.gap, mine, theirs, {});
    const fields = changedParts(mine, gap).map(({ label }) => label.toLowerCase());
    if (fields.length) combined = { by: current.by, at: current.at, fields };
  }
  if (gap?.picture === inSharedBook) gap = { ...gap, picture: theirs?.picture };
  const version: Version = {
    gap,
    rev: (current?.rev ?? 0) + 1,
    by: me,
    at: entry.change?.at ?? now,
  };
  // Keep the phone's copy removed after a change to another part.
  const kept = mine?.picture === inSharedBook && gap ? { ...gap, picture: inSharedBook } : gap;
  return {
    server: { ...server, [id]: version },
    received: true,
    entry: { id, gap: kept, base: { ...version, gap: kept }, combined },
  };
}

/** Takes over what others changed, except where a change of our own still waits. */
export function receiveOthers(book: Book, server: Server, now = Date.now()) {
  const news: { version: Version; title: string; added: boolean }[] = [];
  let next = book;
  for (const [id, version] of Object.entries(server)) {
    const entry = book.entries.find((item) => item.id === id);
    if (entry?.change || entry?.conflict || entry?.base?.rev === version.rev) continue;
    if (!entry && !version.gap) continue;
    const named = version.gap ?? entry?.gap;
    if (version.by !== me) {
      news.push({ version, title: named ? placeOf(named) : 'A gap', added: !entry });
    }
    next = version.gap
      ? putEntry(next, { id, gap: version.gap, base: version })
      : dropEntry(next, id);
  }
  return { book: next === book ? book : { ...next, lastSync: now }, news };
}

export function saveDecision(book: Book, entry: Entry, choices: ConflictChoices, now = Date.now()) {
  const { theirs } = entry.conflict!;
  const result = decide(entry, choices);
  const decision: Decision = {
    id: `${entry.id}-${now}`,
    entry: { ...entry, conflict: { theirs, choices } },
    result,
    at: now,
  };
  const settled: Entry = { id: entry.id, gap: entry.gap, base: theirs };
  let next: Book;
  if (!sameGap(result, theirs.gap)) next = changeEntry(book, settled, result, now);
  else if (result) next = putEntry(book, { ...settled, gap: result });
  else next = dropEntry(book, entry.id);
  return { ...next, decisions: [decision, ...book.decisions].slice(0, 20) };
}

/** A later edit would be lost by going back, so such a decision stays as it is. */
export function canReopen(book: Book, { entry, result }: Decision) {
  const current = book.entries.find(({ id }) => id === entry.id);
  return !current?.conflict && sameGap(current?.gap ?? null, result);
}

export function reopenDecision(book: Book, decision: Decision): Book {
  const decisions = book.decisions.filter(({ id }) => id !== decision.id);
  return putEntry({ ...book, decisions }, decision.entry);
}
