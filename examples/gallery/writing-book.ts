import { useCallback, useRef, useState } from 'react';
import { richTextToText, type RichTextEditorActions } from '@slop2gether/react/rich-text-editor';
import { manuscript } from './writing-manuscript';

export type Chapter = {
  id: string;
  title: string;
  html: string;
  text: string;
  words: number;
  deleted?: boolean;
};

export type Notice = { message: string; chapters?: string[]; undo: () => void };

export const chapterName = ({ title }: Chapter) => title.trim() || 'Untitled chapter';

export function countWords(text: string) {
  return text.split(/[\s—–]+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

function readChapter(html: string) {
  const text = richTextToText(html);
  return { html, text, words: countWords(text) };
}

const loadBook = (): Chapter[] =>
  manuscript.map(({ title, html }, index) => ({ id: `ch-${index}`, title, ...readChapter(html) }));

export function useBook() {
  const [all, setAll] = useState(loadBook);
  const [current, setCurrent] = useState(all[0].id);
  const [notice, setNotice] = useState<Notice>();
  const editors = useRef(new Map<string, RichTextEditorActions>());
  const nextId = useRef(all.length);
  const applying = useRef(false);
  const chapters = all.filter((chapter) => !chapter.deleted);

  const update = useCallback((id: string, changes: Partial<Chapter>) => {
    setAll((items) => items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }, []);

  const write = useCallback(
    (id: string, html: string) => {
      update(id, readChapter(html));
      // A later edit would be the one to undo. The chapter's own history still has the replacement.
      if (!applying.current) setNotice((last) => (last?.chapters?.includes(id) ? undefined : last));
    },
    [update],
  );

  // Edits made for the whole book at once keep their own undo action.
  function apply(run: () => void) {
    applying.current = true;
    run();
    applying.current = false;
  }

  function add() {
    const id = `ch-${nextId.current++}`;
    setAll([...all, { id, title: '', html: '', text: '', words: 0 }]);
    setCurrent(id);
    return id;
  }

  // A deleted chapter stays mounted until its notice closes, so undo also restores its history.
  function remove(chapter: Chapter) {
    const index = chapters.indexOf(chapter);
    setAll(
      all.flatMap((item) => {
        if (item === chapter) return { ...item, deleted: true };
        return item.deleted ? [] : item;
      }),
    );
    if (current === chapter.id) setCurrent((chapters[index + 1] ?? chapters[index - 1]).id);
    setNotice({
      message: `Deleted “${chapterName(chapter)}”.`,
      undo() {
        update(chapter.id, { deleted: false });
        setCurrent(chapter.id);
      },
    });
  }

  function reorder(ids: string[]) {
    const order = ids.map((id) => all.find((item) => item.id === id)!);
    setAll(all.map((item) => (item.deleted ? item : order.shift()!)));
  }

  const dismiss = () => {
    setNotice(undefined);
    setAll((items) => items.filter((item) => !item.deleted));
  };

  const actions = { update, write, apply, add, remove, reorder, setCurrent, setNotice, dismiss };
  return { all, chapters, current, notice, editors: editors.current, ...actions };
}

export type Book = ReturnType<typeof useBook>;
