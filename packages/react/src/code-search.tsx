'use client';

import {
  SearchQuery,
  closeSearchPanel,
  findNext,
  findPrevious,
  getSearchQuery,
  replaceAll,
  replaceNext,
  setSearchQuery,
} from '@codemirror/search';
import type { Text } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { useEffect, useMemo, useRef } from 'react';
import { Button } from './button.js';
import type { CodeEditorTexts } from './code-editor.js';
import { FindReplace } from './find-replace.js';
import { IconButton } from './icon-button.js';

type Match = { from: number; to: number };
type Options = Partial<Pick<SearchQuery, 'search' | 'replace'>> &
  Partial<Pick<SearchQuery, 'caseSensitive' | 'regexp' | 'wholeWord'>>;

const maxMatches = 10_000;

function findMatches(query: SearchQuery, doc: Text) {
  const matches: Match[] = [];
  if (!query.valid) return matches;
  const cursor = query.getCursor(doc);
  for (let next = cursor.next(); !next.done; next = cursor.next()) {
    // A regular expression such as "a*" also matches nothing at all.
    if (next.value.from < next.value.to) matches.push(next.value);
    if (matches.length === maxMatches) break;
  }
  return matches;
}

function select(view: EditorView, match: Match | undefined, query?: SearchQuery) {
  view.dispatch({
    selection: match && { anchor: match.from, head: match.to },
    effects: [
      query ? setSearchQuery.of(query) : [],
      match ? EditorView.scrollIntoView(match.from, { y: 'nearest', yMargin: 60 }) : [],
    ].flat(),
    userEvent: 'select.search',
  });
}

function close(view: EditorView) {
  closeSearchPanel(view);
  view.focus();
}

export function CodeSearch({ view, texts }: { view: EditorView; texts: CodeEditorTexts }) {
  const root = useRef<HTMLDivElement>(null);
  const { state } = view;
  const query = getSearchQuery(state);
  const matches = useMemo(() => findMatches(query, state.doc), [query, state.doc]);
  const { from, to } = state.selection.main;
  const active = matches.findIndex((match) => match.from === from && match.to === to);

  useEffect(() => {
    const input = root.current!.querySelector('input')!;
    input.focus();
    input.select();
  }, []);

  function change(options: Options) {
    const { search, replace, caseSensitive, regexp, wholeWord } = query;
    const next = new SearchQuery({
      ...{ search, replace, caseSensitive, regexp, wholeWord, literal: true },
      ...options,
    });
    if ('replace' in options) return view.dispatch({ effects: setSearchQuery.of(next) });
    const found = findMatches(next, state.doc);
    select(view, found.find((match) => match.from >= from) ?? found[0], next);
  }

  function move(index: number) {
    if (active >= 0) select(view, matches[index]);
    else if (index) findPrevious(view);
    else findNext(view);
  }

  const toggle = (key: 'caseSensitive' | 'wholeWord' | 'regexp', label: string, sign: string) => (
    <Button
      aria-label={label}
      title={label}
      aria-pressed={query[key]}
      onClick={() => change({ [key]: !query[key] })}
    >
      <span aria-hidden="true">{sign}</span>
    </Button>
  );

  return (
    <div
      ref={root}
      className="s2g-code-search"
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        const { key, shiftKey, ctrlKey, metaKey } = event;
        const find = key.toLowerCase() === 'f' && (ctrlKey || metaKey) && !shiftKey;
        if (key === 'F3') (shiftKey ? findPrevious : findNext)(view);
        else if (find) root.current!.querySelector('input')!.select();
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}
      // Escape closes the search before the field would only clear itself.
      onKeyDownCapture={(event) => {
        if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        close(view);
      }}
    >
      <FindReplace
        query={query.search}
        onQueryChange={(search) => change({ search })}
        matchCount={matches.length}
        activeIndex={active}
        onActiveIndexChange={move}
        {...(!state.readOnly && {
          replacement: query.replace,
          onReplacementChange: (replace: string) => change({ replace }),
          onReplace: () => replaceNext(view),
          onReplaceAll: () => replaceAll(view),
        })}
      />
      <div className="s2g-code-search-options">
        <div role="group" aria-label={texts.searchOptions}>
          {toggle('caseSensitive', texts.matchCase, texts.matchCaseSign)}
          {toggle('wholeWord', texts.wholeWords, '|ab|')}
          {toggle('regexp', texts.regularExpression, '.*')}
        </div>
        <IconButton label={texts.closeSearch} title={texts.closeSearch} onClick={() => close(view)}>
          <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 3l10 10M13 3 3 13" />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
