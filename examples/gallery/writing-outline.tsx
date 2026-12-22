import { useState } from 'react';
import { ActionMenu, Button, ReorderableList } from '@slop2gether/react';
import { chapterName, type Book, type Chapter } from './writing-book';
import type { Search } from './writing-search';

type OutlineProps = {
  book: Book;
  search: Search;
  open: (id: string) => void;
  rename: (id: string) => void;
  remove: (id: string) => void;
  add: () => void;
};

function chapterActions(index: number, total: number) {
  const only = total === 1;
  return [
    { value: 'rename', label: 'Rename' },
    { value: 'up', label: 'Move up', disabled: index === 0 },
    { value: 'down', label: 'Move down', disabled: index === total - 1 },
    {
      value: 'delete',
      label: 'Delete',
      variant: 'destructive' as const,
      separatorBefore: true,
      disabled: only,
      disabledReason: only ? 'A book keeps at least one chapter.' : undefined,
    },
  ];
}

export function Outline({ book, search, open, rename, remove, add }: OutlineProps) {
  const { chapters, current } = book;
  const [moved, setMoved] = useState('');
  const searching = search.open && search.query !== '';
  const matches = (id: string) => search.matches.filter(({ chapter }) => chapter === id).length;

  function act(action: string, chapter: Chapter, index: number) {
    if (action === 'rename') return rename(chapter.id);
    if (action === 'delete') return remove(chapter.id);
    const ids = chapters.map(({ id }) => id);
    const to = action === 'up' ? index - 1 : index + 1;
    ids.splice(index, 1);
    ids.splice(to, 0, chapter.id);
    book.reorder(ids);
    setMoved(`${chapterName(chapter)} moved to position ${to + 1} of ${ids.length}.`);
  }

  function row(chapter: Chapter, index: number) {
    const { id, words } = chapter;
    const unit = searching ? 'matches' : 'words';
    return (
      <span className="writing-row">
        <button
          type="button"
          className="s2g-sidebar-item"
          data-chapter={id}
          aria-current={id === current ? 'page' : undefined}
          aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
          onClick={() => open(id)}
        >
          <span>{chapterName(chapter)}</span>
          <span className="s2g-sidebar-count">
            {(searching ? matches(id) : words).toLocaleString('en')}
            <span className="writing-hidden"> {unit}</span>
          </span>
        </button>
        <ActionMenu
          iconOnly
          label={`Actions for ${chapterName(chapter)}`}
          items={chapterActions(index, chapters.length)}
          onAction={(action) => act(action, chapter, index)}
        />
      </span>
    );
  }

  return (
    <nav className="writing-outline" aria-label="Chapters">
      <div className="writing-columns" aria-hidden="true">
        <span>Chapters</span>
        <span>{searching ? 'Matches' : 'Words'}</span>
      </div>
      <ReorderableList
        aria-label="Chapters in reading order"
        variant="plain"
        showMoveButtons={false}
        items={chapters.map((chapter) => ({ id: chapter.id, label: chapterName(chapter) }))}
        onReorder={(items) => book.reorder(items.map(({ id }) => id))}
        renderLabel={(_, index) => row(chapters[index], index)}
      />
      <Button onClick={add}>
        <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
          <path d="M8 3v10M3 8h10" />
        </svg>
        Add chapter
      </Button>
      <span className="writing-hidden" role="status">
        {moved}
      </span>
    </nav>
  );
}
