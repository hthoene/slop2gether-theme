import { useEffect, useRef, useState } from 'react';
import type { ConflictChoices } from '@slop2gether/react';
import {
  inSharedBook,
  sampleDay,
  timeOf,
  titleOf,
  type Decision,
  type Entry,
  type Gap,
  type Server,
} from './wall-book';
import {
  changeEntry,
  dropEntry,
  putEntry,
  queue,
  receiveOthers,
  reopenDecision,
  saveDecision,
  send,
} from './wall-merge';
import {
  followWorld,
  loadDrafts,
  loadWorld,
  phoneSize,
  resetWallSurvey,
  saveDrafts,
  saveWorld,
  type Draft,
  type World,
} from './wall-storage';

export type Message = { message: string; action?: { label: string; onClick: () => void } };

const phoneFull = { message: 'This phone is full, so nothing was changed.' };
const startOfDay = (): World => ({ ...sampleDay(), demo: { online: false, fail: 'f64' } });

/** Finishes one transfer. A reply always reaches the screen, even when storage is full. */
function finishTransfer(world: World, entry: Entry): World {
  const { demo, server } = world;
  if (demo.fail === 'any' || demo.fail === entry.id) {
    const error = 'The shared book did not answer in time.';
    return {
      ...world,
      demo: { ...demo, fail: undefined },
      book: putEntry(world.book, { ...entry, error }),
    };
  }
  const outcome = send(server, entry);
  const gone = outcome.received && !outcome.entry.gap;
  const book = gone ? dropEntry(world.book, entry.id) : putEntry(world.book, outcome.entry);
  return {
    ...world,
    server: outcome.server,
    book: outcome.received ? { ...book, lastSync: Date.now() } : book,
  };
}

function useWorld() {
  const [world, setWorld] = useState(loadWorld);
  const latest = useRef(world);

  function show(next: World) {
    latest.current = next;
    setWorld(next);
  }

  /** Nothing changes on screen unless the phone could store it. */
  function update(change: (world: World) => World) {
    const next = change(latest.current);
    if (!saveWorld(next)) return false;
    show(next);
    return true;
  }

  /** For replies and demo switches. An unsaved reply is simply requested again after a reload. */
  function force(change: (world: World) => World) {
    const next = change(latest.current);
    saveWorld(next);
    show(next);
  }

  useEffect(() => followWorld(() => show(loadWorld())), []);
  return { world, latest, update, force, show };
}

function useDrafts(room: number) {
  const [drafts, setDrafts] = useState(loadDrafts);
  const [stored, setStored] = useState(true);
  useEffect(() => setStored(saveDrafts(drafts, room)), [drafts, room]);

  function setDraft(id: string, draft: Draft | undefined) {
    setDrafts((current) => {
      if (draft) return { ...current, [id]: draft };
      return Object.fromEntries(Object.entries(current).filter(([key]) => key !== id));
    });
  }
  return { drafts, setDraft, setDrafts, draftsStored: stored };
}

type WorldStore = ReturnType<typeof useWorld>;

function useTransfer({ world, latest, force }: WorldStore, notify: (message: Message) => void) {
  const [done, setDone] = useState(0);
  const { book, server, demo } = world;
  const waiting = queue(book);
  const next = demo.online ? waiting[0] : undefined;

  useEffect(() => {
    if (!next) return setDone(0);
    const timer = setTimeout(() => {
      force((current) => finishTransfer(current, next));
      setDone((count) => count + 1);
    }, 1400);
    return () => clearTimeout(timer);
  }, [next]);

  useEffect(() => {
    if (!demo.online || next) return;
    const { book: received, news } = receiveOthers(latest.current.book, server);
    if (received === latest.current.book) return;
    force((current) => ({ ...current, book: received }));
    const lines = news.map(({ version, title, added }) => {
      const action = !version.gap ? 'deleted' : added ? 'added' : 'changed';
      return `${version.by} ${action} ${title}.`;
    });
    if (lines.length) notify({ message: lines.join(' ') });
  }, [demo.online, next, server]);

  return {
    sending: next?.id,
    progress: next && { done, total: done + waiting.length },
  };
}

/** Cuts the line. The shared book may already hold a change whose reply never arrives. */
function disconnect(world: World, sending?: string): World {
  const entry = world.book.entries.find(({ id }) => id === sending);
  const demo = { ...world.demo, online: false };
  if (!entry?.change) return { ...world, demo };
  const outcome = send(world.server, entry);
  const change = { ...entry.change, maybeReceived: true };
  return { demo, server: outcome.server, book: putEntry(world.book, { ...entry, change }) };
}

function colleagueTarget({ book, server }: World) {
  return book.entries
    .filter(({ id, change, conflict }) => change && !conflict && server[id]?.gap)
    .sort((a, b) => b.change!.at - a.change!.at)[0] as Entry | undefined;
}

function colleagueChange(server: Server, id: string, kind: 'edit' | 'delete'): Server {
  const { gap, rev } = server[id];
  const at = Date.now();
  if (kind === 'delete') {
    const reason = 'Rebuilt by the estate last week.';
    return { ...server, [id]: { gap: null, rev: rev + 1, by: 'Tove Birk', at, reason } };
  }
  const width = Math.round((gap!.width + 0.7) * 10) / 10;
  const note = 'Measured again with a tape. The upper courses are loose.';
  return {
    ...server,
    [id]: { gap: { ...gap!, width, note }, rev: rev + 1, by: 'Marn Oakes', at },
  };
}

function useDemo(store: WorldStore, sending?: string) {
  const { world, latest, force, show } = store;
  return {
    target: colleagueTarget(world),
    setOnline(online: boolean) {
      if (online) return force((w) => ({ ...w, demo: { ...w.demo, online } }));
      force((w) => disconnect(w, sending));
    },
    setFull: (full: boolean) =>
      force((w) => ({
        ...w,
        demo: { ...w.demo, limit: full ? phoneSize(w.book) + 120 : undefined },
      })),
    setFail: (fail: boolean) =>
      force((w) => ({ ...w, demo: { ...w.demo, fail: fail ? 'any' : undefined } })),
    colleague(kind: 'edit' | 'delete') {
      const target = colleagueTarget(latest.current);
      if (!target) return;
      force((w) => ({ ...w, server: colleagueChange(w.server, target.id, kind) }));
    },
    restart() {
      resetWallSurvey();
      show(startOfDay());
    },
  };
}

function useChanges({ latest, update }: WorldStore, notify: (message: Message) => void) {
  const find = (id: string) => latest.current.book.entries.find((entry) => entry.id === id);

  function save(id: string, gap: Gap, draft?: Draft) {
    const entry = find(id) ?? { id, gap: null };
    // An edit that started from an older version still has to face the newer one.
    const start = entry.change || !draft ? entry : { ...entry, base: draft.base };
    const saved = update((w) => ({ ...w, book: changeEntry(w.book, start, gap) }));
    // The form explains a full phone itself, next to what was entered.
    if (!saved && !draft) notify(phoneFull);
    return saved;
  }

  function restore(entry: Entry) {
    const restored = update((w) => {
      const current = w.book.entries.find(({ id }) => id === entry.id);
      const unsent = current?.change && !current.conflict && !current.change.maybeReceived;
      if (unsent || !entry.base) return { ...w, book: putEntry(w.book, entry) };
      return { ...w, book: changeEntry(w.book, { ...entry, change: undefined }, entry.gap) };
    });
    if (!restored) notify(phoneFull);
  }

  function remove(id: string) {
    const entry = find(id)!;
    if (!update((w) => ({ ...w, book: changeEntry(w.book, entry, null) }))) {
      notify(phoneFull);
      return false;
    }
    notify({
      message: `${titleOf(entry)} is deleted.`,
      action: { label: 'Undo', onClick: () => restore(entry) },
    });
    return true;
  }

  function retry(ids: readonly string[]) {
    const clear = (entry: Entry) =>
      ids.includes(entry.id) ? { ...entry, error: undefined } : entry;
    update((w) => ({ ...w, book: { ...w.book, entries: w.book.entries.map(clear) } }));
  }

  return { save, remove, retry };
}

function useDecisions(store: WorldStore, notify: (message: Message) => void) {
  const { latest, update, force } = store;
  function reopen(decision: Decision) {
    const reopened = update((w) => ({ ...w, book: reopenDecision(w.book, decision) }));
    if (!reopened) notify(phoneFull);
    return reopened;
  }

  return {
    reopen,
    choose: (entry: Entry, choices: ConflictChoices) =>
      force((w) => {
        const conflict = { ...entry.conflict!, choices };
        return { ...w, book: putEntry(w.book, { ...entry, conflict }) };
      }),
    settle(entry: Entry) {
      const { choices } = entry.conflict!;
      if (!update((w) => ({ ...w, book: saveDecision(w.book, entry, choices) }))) return false;
      const [decision] = latest.current.book.decisions;
      notify({
        message: `Your decision about ${titleOf(entry)} is saved.`,
        action: { label: 'Undo', onClick: () => reopen(decision) },
      });
      return true;
    },
  };
}

/** Pictures whose current version the shared book already holds. */
export function removablePictures(world: World) {
  return world.book.entries.filter(
    ({ gap, base, change, conflict }) =>
      !change && !conflict && gap?.picture && gap.picture !== inSharedBook && base,
  );
}

export function useWallSurvey(notify: (message: Message) => void) {
  const store = useWorld();
  const { world, update } = store;
  const { limit } = world.demo;
  const drafts = useDrafts(limit === undefined ? Infinity : limit - phoneSize(world.book));
  const transfer = useTransfer(store, notify);

  const demo = useDemo(store, transfer.sending);

  function freeSpace() {
    const ids = removablePictures(world).map(({ id }) => id);
    const strip = (gap: Gap | null) => gap && { ...gap, picture: inSharedBook };
    const entries = world.book.entries.map((entry) =>
      ids.includes(entry.id)
        ? { ...entry, gap: strip(entry.gap), base: { ...entry.base!, gap: strip(entry.base!.gap) } }
        : entry,
    );
    return update((w) => ({ ...w, book: { ...w.book, entries } }));
  }

  return {
    world,
    ...drafts,
    ...transfer,
    ...useChanges(store, notify),
    ...useDecisions(store, notify),
    demo: { ...demo, restart: () => (demo.restart(), drafts.setDrafts({})) },
    freeSpace,
    lastSync: timeOf(world.book.lastSync),
  };
}

export type WallStore = ReturnType<typeof useWallSurvey>;
