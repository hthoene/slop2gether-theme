import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { RichTextRange } from '@slop2gether/react/rich-text-editor';
import { splitHighlights } from '@slop2gether/theme/components/highlight.mjs';
import type { Book, Chapter } from './writing-book';

export type Match = RichTextRange & { chapter: string };

export function findMatches({ id, text }: Pick<Chapter, 'id' | 'text'>, query: string): Match[] {
  if (!query) return [];
  let from = 0;
  return splitHighlights(text, query).flatMap((part) => {
    const range = { chapter: id, from, to: from + part.text.length };
    from = range.to;
    return part.match ? range : [];
  });
}

const count = (total: number, noun: string, plural = noun + 's') =>
  `${total} ${total === 1 ? noun : plural}`;

/** Search the whole book in reading order, starting from a place in one of its chapters. */
export function useSearch(book: Book) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [place, setPlace] = useState({ chapter: book.current, from: 0 });
  const revealing = useRef(false);
  const { chapters, current, editors } = book;
  const matches = useMemo(
    () => (open ? chapters.flatMap((chapter) => findMatches(chapter, query)) : []),
    [open, chapters, query],
  );

  const position = (id: string) => chapters.findIndex((chapter) => chapter.id === id);
  const start = position(place.chapter);
  const following = matches.findIndex(({ chapter, from }) => {
    const index = position(chapter);
    return index > start || (index === start && from >= place.from);
  });
  const activeIndex = Math.max(following, 0);
  const active: Match | undefined = matches[activeIndex];

  // Open the chapter of the match first. Its editor can only scroll once it is visible.
  useLayoutEffect(() => {
    if (!revealing.current) return;
    if (active && active.chapter !== current) return book.setCurrent(active.chapter);
    revealing.current = false;
    reveal();
  });

  function reveal() {
    if (active?.chapter === current) editors.get(current)?.reveal(active);
  }

  function goTo(next: { chapter: string; from: number }) {
    revealing.current = true;
    setPlace({ ...next });
  }

  function begin() {
    const editor = editors.get(current);
    const range = editor?.getSelection() ?? { from: 0, to: 0 };
    const text = chapters[position(current)].text.slice(range.from, range.to);
    if (text && !text.includes('\n') && text.length < 80) setQuery(text);
    setOpen(true);
    goTo({ chapter: current, from: range.from });
  }

  function close() {
    setOpen(false);
    const editor = editors.get(current);
    editor?.select(active?.chapter === current ? active : editor.getSelection());
  }

  function replace() {
    if (!active) return;
    // Show a match in another chapter before changing it.
    if (active.chapter !== current) return goTo(active);
    book.apply(() => editors.get(current)!.replace([active], replacement));
    goTo({ chapter: current, from: active.from + replacement.length });
  }

  function replaceAll() {
    const changed = chapters.filter(({ id }) => matches.some(({ chapter }) => chapter === id));
    const ids = changed.map(({ id }) => id);
    const each = (run: (id: string) => void) => book.apply(() => ids.forEach(run));
    each((id) => {
      const ranges = matches.filter(({ chapter }) => chapter === id);
      editors.get(id)!.replace(ranges, replacement);
    });
    book.setNotice({
      message: `Replaced ${count(matches.length, 'match', 'matches')} in ${count(ids.length, 'chapter')}.`,
      chapters: ids,
      undo: () => each((id) => editors.get(id)!.undo()),
    });
  }

  const bar = {
    query,
    onQueryChange(next: string) {
      revealing.current = true;
      setQuery(next);
    },
    replacement,
    onReplacementChange: setReplacement,
    matchCount: matches.length,
    activeIndex,
    onActiveIndexChange: (index: number) => goTo(matches[index]),
    onReplace: replace,
    onReplaceAll: replaceAll,
  };
  return { open, query, matches, active, bar, begin, close, reveal, setPlace };
}

export type Search = ReturnType<typeof useSearch>;
