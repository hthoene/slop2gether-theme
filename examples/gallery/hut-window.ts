import { useEffect, useRef, useState } from 'react';
import type { Draft, DraftMode } from './hut-drafts';
import { useMailbox } from './hut-mailbox';
import { folderName, type Thread } from './hut-mail';
import { findRows, plain, searching, type View } from './hut-search';

type Pane = 'folders' | 'list' | 'reader';
type Place = { view: View; open?: string; selected: string[] };

const start: View = { folder: 'inbox', query: '', filters: [], sort: 'newest' };
const rowSelector = (id?: string) => (id ? `[data-row="${id}"]` : '.hut-rows');

/** Move the focus and restore the list position after the next render. */
function useFocus() {
  const root = useRef<HTMLDivElement>(null);
  const target = useRef('');
  const top = useRef<number>(undefined);
  const [, render] = useState(0);
  useEffect(() => {
    if (top.current !== undefined)
      root.current!.querySelector('.hut-rows')!.scrollTop = top.current;
    top.current = undefined;
    if (!target.current) return;
    const element = root.current!.querySelector<HTMLElement>(target.current);
    target.current = '';
    element?.focus({ preventScroll: true });
    // Show the whole draft with its actions, not only the line being written.
    (element?.closest('.hut-composer') ?? element)?.scrollIntoView({ block: 'nearest' });
  });
  return {
    root,
    focus(selector: string) {
      target.current = selector;
      render((count) => count + 1);
    },
    scrollTo: (position: number) => void (top.current = position),
  };
}

export function useMailWindow() {
  const box = useMailbox();
  const { threads, drafts } = box;
  const [view, setView] = useState(start);
  const [open, setOpen] = useState<string>();
  const [selected, setSelected] = useState<string[]>([]);
  const [cursor, setCursor] = useState<string>();
  const [pane, setPane] = useState<Pane>('list');
  const [skimmed, setSkimmed] = useState(false);
  const anchor = useRef<string>(undefined);
  const places = useRef(new Map<string, Place>());
  const scroll = useRef(new Map<string, number>());
  const { root, focus, scrollTo } = useFocus();

  const rows = findRows(threads, drafts, view, open);
  const active = rows.some(({ id }) => id === cursor) ? cursor : rows[0]?.id;
  // One selected row is the open message. Anything else is a selection to act on.
  const picking = selected.length > 1 || (selected.length === 1 && selected[0] !== open);
  const openDraft = drafts.find(({ id }) => id === open);
  const thread = threads.find(({ id }) => id === (openDraft?.thread ?? open));
  const targets = selected.length ? selected : open ? [open] : [];

  /** Narrow windows show one pane at a time. */
  const single = () => root.current!.querySelector('.s2g-mobile-app-bar')!.checkVisibility();

  // Give people a moment to move on before a message counts as read.
  const unread = thread?.unread && !picking ? thread.id : undefined;
  const { read } = box;
  const markRead = useRef(read);
  markRead.current = read;
  useEffect(() => {
    if (!unread) return;
    const timer = setTimeout(() => markRead.current(unread), skimmed ? 2500 : 600);
    return () => clearTimeout(timer);
    // Marking the open message as unread leaves the timer alone.
  }, [open, picking]);

  function show(id: string | undefined, next: Pane | 'stay' = 'reader') {
    box.tidy((draft) => draft.id === id || draft.thread === id);
    setOpen(id);
    setSelected(id ? [id] : []);
    if (id) setCursor(id);
    anchor.current = id;
    setSkimmed(false);
    if (next === 'stay') return;
    setPane(next);
    if (single()) focus('.hut-subject');
  }

  function select(ids: string[], to: string) {
    setCursor(to);
    setSelected(ids);
    if (single()) setOpen(undefined);
    else if (ids.length === 1) setOpen(ids[0]);
    else if (!ids.length) setOpen(undefined);
  }

  function toggle(id: string) {
    anchor.current = id;
    const visible = selected.filter((item) => rows.some((row) => row.id === item));
    select(visible.includes(id) ? visible.filter((item) => item !== id) : [...visible, id], id);
  }

  function extend(id: string) {
    const from = rows.findIndex((row) => row.id === (anchor.current ?? active));
    const to = rows.findIndex((row) => row.id === id);
    const range = rows.slice(Math.min(from, to), Math.max(from, to) + 1).map((row) => row.id);
    select(range, id);
    focus(rowSelector(id));
  }

  /** Move by rows. Extending keeps the first row, moving alone leaves the selection. */
  function step(by: number, how: 'open' | 'extend' | 'move' = 'open') {
    const index = rows.findIndex(({ id }) => id === active);
    const started = cursor === active || selected.length > 0;
    const row = rows[Math.max(0, Math.min(rows.length - 1, started ? index + by : index))];
    if (!row) return;
    if (how === 'extend') return extend(row.id);
    if (how === 'move' || (single() && pane === 'list')) setCursor(row.id);
    else show(row.id, 'stay');
    focus(single() && pane === 'reader' ? '.hut-subject' : rowSelector(row.id));
  }

  function clearSelection() {
    const kept = open && selected.includes(open) ? open : undefined;
    setSelected(kept ? [kept] : []);
    focus(rowSelector(active));
  }

  function look(next: Partial<View>) {
    const changed = { ...view, ...next };
    if (!searching(view))
      scroll.current.set(view.folder, root.current!.querySelector('.hut-rows')!.scrollTop);
    scrollTo((!searching(changed) && scroll.current.get(changed.folder)) || 0);
    if (next.folder) {
      places.current.set(view.folder, { view, open, selected });
      const before = places.current.get(next.folder);
      const found = findRows(threads, drafts, changed);
      const again = found.find(({ id }) => id === before?.open)?.id;
      box.tidy(() => false);
      setOpen(single() ? undefined : again);
      setSelected(again && !single() ? [again] : []);
      setCursor(again);
    } else {
      setSelected(open ? [open] : []);
    }
    setView(changed);
    setPane('list');
  }

  /** After rows have left the list, continue with the one that takes their place. */
  function settle(ids: string[], nextThreads: Thread[], nextDrafts: Draft[], keepFocus: boolean) {
    const remaining = findRows(nextThreads, nextDrafts, view, open);
    const left = (id: string) => !remaining.some((row) => row.id === id);
    if (!ids.some(left)) return;
    const index = Math.max(...ids.map((id) => rows.findIndex((row) => row.id === id)));
    const near =
      rows.slice(index + 1).find(({ id }) => !left(id)) ??
      [...rows.slice(0, index)].reverse().find(({ id }) => !left(id));
    setCursor(near?.id);
    anchor.current = near?.id;
    setSkimmed(true);
    if (single()) {
      setPane('list');
      setOpen(undefined);
      setSelected([]);
    } else {
      setOpen(near?.id);
      setSelected(near ? [near.id] : []);
    }
    if (!keepFocus || single()) focus(rowSelector(near?.id));
  }

  const count = (ids: string[]) =>
    ids.length === 1 ? 'Conversation' : ids.length + ' conversations';
  const threadsIn = (ids: string[]) =>
    ids
      .map((id) => drafts.find((draft) => draft.id === id)?.thread ?? id)
      .filter((id) => threads.some((item) => item.id === id));

  /** Undo leads back to the rows and the search that were on screen. */
  function comeBack() {
    const place = { view, open, selected };
    return () => {
      setView(place.view);
      setSelected(place.selected);
      setCursor(place.selected.at(-1) ?? place.open);
      anchor.current = place.selected.at(-1) ?? place.open;
      if (single()) setPane('list');
      setOpen(single() ? undefined : place.open);
      setSkimmed(true);
      focus(rowSelector(place.selected.at(-1) ?? place.open));
    };
  }

  function move(folder: string, ids = targets, keepFocus = false) {
    const found = threadsIn(ids).filter((id) =>
      threads.some((item) => item.id === id && item.folder !== folder),
    );
    if (!found.length) return;
    const done = folder === 'archive' ? 'archived' : 'moved to ' + folderName(folder);
    const next = box.change(found, { folder }, `${count(found)} ${done}`, comeBack());
    settle(found, next, drafts, keepFocus);
  }

  function remove(ids = targets, keepFocus = false) {
    const written = ids.filter((id) => drafts.some((draft) => draft.id === id));
    if (!written.length) return move('trash', ids, keepFocus);
    const others = ids.filter((id) => !written.includes(id));
    const next = others.length
      ? box.change(others, { folder: 'trash' }, `${count(others)} moved to Trash`, comeBack())
      : threads;
    settle(ids, next, box.discard(written, comeBack()), keepFocus);
  }

  function markUnread(unread: boolean, ids = targets) {
    const found = threadsIn(ids);
    if (!found.length) return;
    const state = unread ? 'unread' : 'read';
    const next = box.change(found, { unread }, `${count(found)} marked as ${state}`, comeBack());
    settle(found, next, drafts, true);
  }

  function write(mode: DraftMode, all = false) {
    if (mode !== 'new' && (!thread || picking)) return;
    const same = drafts.find((item) => item.thread === thread?.id && item.mode === mode);
    if (mode !== 'new' && same) {
      box.edit(same.id, { closed: false });
      return focus(`[data-draft="${same.id}"] [role="textbox"]`);
    }
    if (mode === 'new') box.tidy(() => false);
    const id = box.begin(mode, thread, all);
    if (mode === 'new') {
      setOpen(id);
      setSelected([id]);
    }
    setPane('reader');
    focus(`[data-draft="${id}"] ` + (mode === 'reply' ? '[role="textbox"]' : 'input'));
  }

  function resume(id: string) {
    box.edit(id, { closed: false });
    setOpen(id);
    setSelected([id]);
    setPane('reader');
    focus(`[data-draft="${id}"] [role="textbox"]`);
  }

  function leaveReader() {
    setOpen(undefined);
    setSelected([]);
    setPane('list');
    focus(rowSelector(active));
  }

  function closeDraft(draft: Draft) {
    box.close(draft.id);
    if (draft.thread && open !== draft.id) focus('.hut-subject');
    else leaveReader();
  }

  function discard(draft: Draft) {
    const next = box.discard([draft.id], () => resume(draft.id));
    if (open === draft.thread) focus('.hut-subject');
    else if (rows.some(({ id }) => id === draft.id)) settle([draft.id], threads, next, false);
    else leaveReader();
  }

  function send(draft: Draft) {
    const id = box.send(draft, () => resume(draft.id)) ?? draft.thread!;
    setOpen(id);
    setSelected([id]);
    focus('.hut-subject');
  }

  function back() {
    if (pane === 'folders') return setPane('list');
    if (pane === 'list') {
      setPane('folders');
      return focus('.hut-folders ' + (searching(view) ? 'a' : '[aria-current]'));
    }
    box.tidy(() => false);
    leaveReader();
  }

  // The draft you left most recently, unless it was closed or is in view.
  const waiting = drafts
    .filter(({ id, closed, thread: of }) => !closed && id !== open && (!of || of !== thread?.id))
    .sort((a, b) => b.at - a.at)
    .find(({ html, subject, to }) => plain(html) || subject.trim() || to.length);

  return {
    ...{ box, root, focus, view, look, rows, active, open, openDraft, thread, selected, picking },
    ...{ pane, setPane, show, toggle, extend, step, clearSelection, single, back, targets },
    ...{ move, remove, markUnread, write, resume, closeDraft, discard, send, waiting },
    searching: searching(view),
    focusRow: () => focus(rowSelector(active)),
    selectAll() {
      select(
        rows.map(({ id }) => id),
        active ?? '',
      );
    },
  };
}

export type MailWindow = ReturnType<typeof useMailWindow>;
