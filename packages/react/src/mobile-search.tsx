'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { classes } from './control.js';
import { Dialog, type DialogProps } from './dialog.js';
import { useDialogViewport } from './dialog-viewport.js';
import { SearchField, type SearchFieldProps } from './search-field.js';
import { useTexts } from './language.js';

export const mobileSearchTexts = {
  backLabel: 'Back',
  recentLabel: 'Recent searches',
  removeLabel: (query: string) => `Remove ${query} from recent searches`,
  formatResults: (count: number, query: string) => {
    if (!count) return `No results for “${query}”`;
    return count === 1 ? '1 result' : `${count} results`;
  },
  suggestionsLabel: 'Suggestions',
};

export type MobileSearchResult = {
  value: string;
  label: string;
  detail?: string;
};

export type MobileSearchProps = Omit<
  DialogProps,
  | 'placement'
  | 'stickyHeader'
  | 'stickyActions'
  | 'aria-label'
  | 'aria-labelledby'
  | 'children'
  | 'onSelect'
  | 'results'
> &
  Pick<SearchFieldProps, 'clearLabel' | 'loading' | 'loadingMessage' | 'formatResults'> & {
    label: string;
    backLabel?: string;
    query: string;
    onQueryChange: (query: string) => void;
    onSearch?: (query: string) => void;
    recent: readonly string[];
    recentLabel?: string;
    onRemove: (query: string) => void;
    removeLabel?: (query: string) => string;
    suggestions: readonly string[];
    suggestionsLabel?: string;
    results: readonly MobileSearchResult[];
    onSelect: (value: string) => void;
  };

function SymbolIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function Queries({
  heading,
  items,
  choose,
  remove,
  removeLabel,
}: {
  heading: string;
  items: readonly string[];
  choose: (query: string) => void;
  remove?: (query: string) => void;
  removeLabel?: (query: string) => string;
}) {
  if (!items.length) return null;
  return (
    <>
      <h2>{heading}</h2>
      <ul>
        {items.map((item) => (
          <li key={item}>
            <button type="button" onClick={() => choose(item)}>
              <SymbolIcon
                path={
                  remove
                    ? 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2'
                    : 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6'
                }
              />
              <bdi>{item}</bdi>
            </button>
            {remove && (
              <button type="button" aria-label={removeLabel?.(item)} onClick={() => remove(item)}>
                <SymbolIcon path="M6 6l12 12M6 18L18 6" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function Results({ results, onSelect }: Pick<MobileSearchProps, 'results' | 'onSelect'>) {
  if (!results.length) return null;
  return (
    <ul>
      {results.map(({ value, label, detail }) => (
        <li key={value}>
          <button type="button" onClick={() => onSelect(value)}>
            <span>
              <bdi>{label}</bdi>
              {detail && <small>{detail}</small>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export const MobileSearch = forwardRef<HTMLDialogElement, MobileSearchProps>(function MobileSearch(
  {
    label,
    backLabel,
    query,
    onQueryChange,
    onSearch,
    recent,
    recentLabel,
    onRemove,
    removeLabel,
    suggestions,
    suggestionsLabel,
    results,
    onSelect,
    clearLabel,
    loading,
    loadingMessage,
    formatResults,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('MobileSearch', mobileSearchTexts, {
    backLabel,
    recentLabel,
    suggestionsLabel,
    removeLabel,
    formatResults,
  });
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const list = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => dialog.current!, []);
  useDialogViewport(dialog);
  const text = query.trim();

  function change(value: string) {
    if (list.current) list.current.scrollTop = 0;
    onQueryChange(value);
  }

  function choose(value: string) {
    change(value);
    onSearch?.(value);
    input.current?.focus();
  }

  return (
    <Dialog
      {...props}
      ref={dialog}
      aria-label={label}
      className={classes('s2g-mobile-search', className)}
    >
      <header className="s2g-mobile-app-bar">
        <button
          type="button"
          aria-label={texts.backLabel}
          onClick={() => dialog.current?.requestClose()}
        >
          <SymbolIcon path="M11 5l-7 7 7 7M4 12h16" />
        </button>
        <SearchField
          ref={(field) => {
            input.current = field;
            if (field) field.autofocus = true;
          }}
          aria-label={label}
          placeholder={label}
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          clearLabel={clearLabel}
          loading={loading}
          loadingMessage={loadingMessage}
          onChange={(event) => change(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'Escape') {
              event.preventDefault();
              dialog.current?.requestClose();
            } else if (event.key === 'Enter') {
              event.preventDefault();
              if (text) {
                onSearch?.(text);
                list.current?.querySelector('button')?.focus();
              }
            }
          }}
        />
      </header>
      <div className="s2g-mobile-search-list" ref={list}>
        <div role="status">{text && !loading && texts.formatResults(results.length, text)}</div>
        {!text ? (
          <>
            <Queries
              heading={texts.recentLabel}
              items={recent}
              choose={choose}
              removeLabel={texts.removeLabel}
              remove={(item) => {
                input.current?.focus();
                onRemove(item);
              }}
            />
            <Queries heading={texts.suggestionsLabel} items={suggestions} choose={choose} />
          </>
        ) : (
          !loading && (
            <Results
              results={results}
              onSelect={(value) => {
                dialog.current?.close();
                onSearch?.(text);
                onSelect(value);
              }}
            />
          )
        )}
      </div>
    </Dialog>
  );
});
