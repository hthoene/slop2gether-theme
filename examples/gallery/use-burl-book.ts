import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sampleIds, samplePage, type Page } from './burl-book';
import {
  failureOf,
  loadBook,
  removePages,
  resetCount,
  saveBook,
  type Desk,
  type Failure,
} from './burl-storage';

const firstDesk: Desk = { order: sampleIds, side: 'left', fingers: 'auto' };
const saveDelay = 400;

type Book = { desk: Desk; pages: readonly Page[] };

const samplePages = () => sampleIds.map((id) => samplePage(id)!);

async function start(): Promise<Book & { failure?: Failure; unused: Page[] }> {
  try {
    const saved = await loadBook();
    if (!saved.desk) return { desk: firstDesk, pages: samplePages(), unused: [] };
    const { desk } = saved;
    const pages = desk.order.flatMap((id) => {
      const page = saved.pages.find((entry) => entry.id === id) ?? samplePage(id);
      return page ? [page] : [];
    });
    const unused = saved.pages.filter(({ id }) => !desk.order.includes(id));
    return { desk, pages, unused };
  } catch (error) {
    return { desk: firstDesk, pages: samplePages(), failure: failureOf(error), unused: [] };
  }
}

/** Photos that no remaining page uses. A copied page shares the photo of its original. */
const looseFrom = (removed: readonly Page[], kept: readonly Page[]) =>
  removed.flatMap(({ photo }) =>
    photo?.own && !kept.some((page) => page.photo?.source === photo.source) ? [photo.source] : [],
  );

/** Holds the pages and writes each change to the device shortly after it happened. */
export function useBurlBook() {
  const [book, setBook] = useState<Book>();
  const [failure, setFailure] = useState<Failure>();
  const latest = useRef<Book>(undefined);
  const dirty = useRef(new Set<string>());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const resets = useRef(resetCount());

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const current = latest.current;
    if (!current || resets.current !== resetCount()) return;
    const ids = [...dirty.current];
    dirty.current.clear();
    try {
      await saveBook(
        current.desk,
        current.pages.filter(({ id }) => ids.includes(id)),
      );
      setFailure(undefined);
    } catch (error) {
      // They stay on the list and go out with the next attempt.
      for (const id of ids) dirty.current.add(id);
      setFailure(failureOf(error));
    }
  }, []);

  useEffect(() => {
    let left = false;
    void start().then(({ failure, unused, ...loaded }) => {
      if (left) return;
      latest.current = loaded;
      setBook(loaded);
      setFailure(failure);
      if (unused.length) void removePages(unused, looseFrom(unused, loaded.pages)).catch(() => {});
    });
    const leave = () => {
      if (timer.current) void flush();
    };
    document.addEventListener('visibilitychange', leave);
    window.addEventListener('pagehide', leave);
    return () => {
      left = true;
      leave();
      document.removeEventListener('visibilitychange', leave);
      window.removeEventListener('pagehide', leave);
    };
  }, [flush]);

  const actions = useMemo(() => {
    function change(update: (book: Book) => Book, changed: readonly string[] = []) {
      if (!latest.current) return;
      const next = update(latest.current);
      latest.current = { ...next, desk: { ...next.desk, order: next.pages.map(({ id }) => id) } };
      for (const id of changed) dirty.current.add(id);
      setBook(latest.current);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), saveDelay);
    }
    return {
      flush,
      setDesk: (desk: Partial<Omit<Desk, 'order'>>) =>
        change((book) => ({ ...book, desk: { ...book.desk, ...desk } })),
      update: (id: string, next: Partial<Page>) =>
        change(
          (book) => ({
            ...book,
            pages: book.pages.map((page) => (page.id === id ? { ...page, ...next } : page)),
          }),
          [id],
        ),
      insert: (page: Page, index: number) =>
        change(
          (book) => ({
            ...book,
            pages: [...book.pages.slice(0, index), page, ...book.pages.slice(index)],
          }),
          [page.id],
        ),
      arrange: (ids: readonly string[]) =>
        change((book) => ({
          ...book,
          pages: ids.map((id) => book.pages.find((page) => page.id === id)!),
        })),
      remove: (id: string) =>
        change((book) => ({ ...book, pages: book.pages.filter((page) => page.id !== id) })),
      /** Called when a deleted page can no longer be brought back. */
      forget: async (page: Page) => {
        const pages = latest.current?.pages ?? [];
        if (pages.some(({ id }) => id === page.id)) return;
        try {
          await removePages([page], looseFrom([page], pages));
          // The new room may be enough for changes that did not fit before.
          if (dirty.current.size) await flush();
        } catch {
          // The next start tries again.
        }
      },
    };
  }, [flush]);

  return { book, failure, actions };
}

export type BookActions = ReturnType<typeof useBurlBook>['actions'];
