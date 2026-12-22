import { useRef, type KeyboardEvent } from 'react';
import { Button, FindReplace, MobileAppBar, StatusBar, Toast } from '@slop2gether/react';
import { chapterName, useBook } from './writing-book';
import { ChapterPage } from './writing-chapter';
import { bookTitle } from './writing-manuscript';
import { Outline } from './writing-outline';
import { useSearch } from './writing-search';
import { writingStyles } from './writing-styles';
import { useViews } from './writing-views';

const words = (count: number) => `${count.toLocaleString('en')} ${count === 1 ? 'word' : 'words'}`;

const searchIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="10" cy="10" r="7" />
    <path d="M15 15l6 6" />
  </svg>
);

export function WritingApp() {
  const book = useBook();
  const search = useSearch(book);
  const { view, show, root, appBar } = useViews(search.reveal);
  const { chapters, current, notice } = book;
  const number = chapters.findIndex(({ id }) => id === current) + 1;
  const chapter = chapters[number - 1];
  const total = chapters.reduce((sum, item) => sum + item.words, 0);
  const shownNotice = useRef(notice);
  if (notice) shownNotice.current = notice;

  function open(id: string) {
    book.setCurrent(id);
    search.setPlace({ chapter: id, from: 0 });
    show('text', '#' + id);
  }

  function rename(id: string) {
    book.setCurrent(id);
    show('text', `#${id} .writing-title`, true);
  }

  function remove(id: string) {
    const index = chapters.findIndex((item) => item.id === id);
    book.remove(chapters[index]);
    const neighbour = chapters[index + 1] ?? chapters[index - 1];
    show(view, `[data-chapter="${neighbour.id}"]`, true);
  }

  function toggleSearch() {
    if (search.open) return search.close();
    search.begin();
    show('text', '.s2g-find-replace input', true);
  }

  function handleKey(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.shiftKey) return;
    if (event.key === 'Escape' && search.open) {
      if (!(event.target as Element).closest('.s2g-find-replace')) return;
      event.preventDefault();
      search.close();
    }
    if (event.key.toLowerCase() !== 'f' || event.ctrlKey === event.metaKey) return;
    event.preventDefault();
    search.begin();
    show('text', '.s2g-find-replace input', true);
  }

  const searchLabel = search.open ? 'Close find and replace' : 'Find and replace';
  return (
    <div className="writing" ref={root} data-view={view} onKeyDown={handleKey}>
      <style>{writingStyles}</style>
      <div className="writing-window">
        <header className="writing-header">
          <strong>{bookTitle}</strong>
          <Button
            aria-expanded={search.open}
            aria-keyshortcuts="Control+f Meta+f"
            onClick={toggleSearch}
          >
            {searchIcon}
            Find and replace
          </Button>
        </header>
        <MobileAppBar
          ref={appBar}
          headingAs="h3"
          heading={view === 'text' ? chapterName(chapter) : bookTitle}
          back={
            view === 'text'
              ? {
                  label: 'Back to chapters',
                  onClick: () => show('chapters', `[data-chapter="${current}"]`),
                }
              : undefined
          }
          actions={
            <button type="button" aria-label={searchLabel} onClick={toggleSearch}>
              {search.open && view === 'text' ? (
                <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M6 18L18 6" />
                </svg>
              ) : (
                searchIcon
              )}
            </button>
          }
        />
        <Outline
          book={book}
          search={search}
          open={open}
          rename={rename}
          remove={remove}
          add={() => rename(book.add())}
        />
        <main className="writing-page">
          {search.open && <FindReplace {...search.bar} />}
          {book.all.map((item) => (
            <ChapterPage
              key={item.id}
              chapter={item}
              visible={item.id === current}
              query={search.open ? search.query : ''}
              activeFrom={search.active?.chapter === item.id ? search.active.from : undefined}
              update={book.update}
              write={book.write}
              editors={book.editors}
            />
          ))}
        </main>
        <Toast
          open={Boolean(notice)}
          onDismiss={book.dismiss}
          action={{ label: 'Undo', onClick: () => shownNotice.current?.undo() }}
        >
          {shownNotice.current?.message ?? ''}
        </Toast>
        <StatusBar
          aria-label="Length"
          documentStatus={`Chapter ${number} of ${chapters.length}`}
          activity={words(chapter.words)}
          selection={`${words(total)} in the book`}
        />
      </div>
    </div>
  );
}
