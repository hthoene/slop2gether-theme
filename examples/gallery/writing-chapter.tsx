import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { RichTextEditor, Textarea } from '@slop2gether/react';
import type { Book, Chapter } from './writing-book';
import { findMatches } from './writing-search';

type ChapterPageProps = Pick<Book, 'update' | 'write' | 'editors'> & {
  chapter: Chapter;
  visible: boolean;
  query: string;
  activeFrom?: number;
};

/** Every chapter keeps its editor, so its undo history and cursor survive a switch. */
export const ChapterPage = memo(function ChapterPage({
  chapter,
  visible,
  query,
  activeFrom,
  update,
  write,
  editors,
}: ChapterPageProps) {
  const { id, title, html, text } = chapter;
  const page = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const scrollTop = useRef(0);
  const highlights = useMemo(
    () => findMatches({ id, text }, query).map((m) => ({ ...m, active: m.from === activeFrom })),
    [id, text, query, activeFrom],
  );

  // Hidden elements lose their scroll position in some browsers.
  useLayoutEffect(() => {
    if (visible) page.current!.scrollTop = scrollTop.current;
  }, [visible]);

  return (
    <div
      ref={page}
      id={id}
      className="writing-chapter"
      role="group"
      aria-label="Chapter"
      tabIndex={-1}
      hidden={!visible}
      onScroll={(event) => {
        if (visible) scrollTop.current = event.currentTarget.scrollTop;
      }}
    >
      <RichTextEditor
        ref={editor}
        variant="page"
        label="Chapter text"
        placeholder="Write the first sentence."
        value={html}
        onValueChange={(next) => write(id, next)}
        highlights={highlights}
        actions={(actions) => {
          if (actions) editors.set(id, actions);
          else editors.delete(id);
        }}
        heading={
          <Textarea
            aria-label="Chapter title"
            className="writing-title"
            placeholder="Untitled chapter"
            rows={1}
            autoGrow
            value={title}
            onChange={(event) =>
              update(id, { title: event.target.value.replace(/\s*\n\s*/g, ' ') })
            }
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
              event.preventDefault();
              editor.current!.focus();
            }}
          />
        }
      />
    </div>
  );
});
