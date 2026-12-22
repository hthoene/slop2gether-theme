'use client';

import { useEffect, useMemo, useState } from 'react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import { Highlight } from './highlight.js';
import { useTexts } from './language.js';

export const comboboxOptionsTexts = {
  listLabel: 'Options',
  unavailableLabel: 'Unavailable',
  minQueryMessage: (length: number) => `Type at least ${length} characters to search.`,
  loadingMessage: 'Loading suggestions…',
  errorMessage: 'Could not load suggestions.',
  retryLabel: 'Retry',
  emptyMessage: 'No matches. Try a different search.',
};

export type ComboboxOption = {
  value: string;
  label: string;
  description?: string;
  keywords?: string;
  group?: string;
  disabled?: boolean;
  disabledReason?: string;
};
export type ComboboxSource = {
  options: readonly ComboboxOption[];
  searchMode?: 'phrase' | 'words';
  ignoreAccents?: boolean;
  minQueryLength?: number;
  debounceMs?: number;
  loadOptions?: (query: string, signal: AbortSignal) => Promise<readonly ComboboxOption[]>;
};

type Suggestions = {
  matches: readonly ComboboxOption[];
  groups: { name: string; options: readonly ComboboxOption[]; start: number }[];
  terms?: string[];
  state?: 'too-short' | 'loading' | 'error';
  retry?: () => void;
};

export type ResultsSnapshot = Suggestions & {
  active: number;
  query?: string;
  ignoreAccents?: boolean;
};

function groupSuggestions(
  options: readonly ComboboxOption[],
  include?: (option: ComboboxOption) => boolean,
): Suggestions {
  if (!include && !options.some((option) => option.group)) {
    return { matches: options, groups: [{ name: '', options, start: 0 }] };
  }
  const byGroup = new Map<string, ComboboxOption[]>([['', []]]);
  for (const option of options) {
    const name = option.group?.trim() ?? '';
    const items = byGroup.get(name) ?? [];
    byGroup.set(name, items);
    if (!include || include(option)) items.push(option);
  }

  const matches: ComboboxOption[] = [];
  const groups = [];
  for (const [name, items] of byGroup) {
    if (!items.length) continue;
    groups.push({ name, options: items, start: matches.length });
    for (const item of items) matches.push(item);
  }
  return { matches, groups };
}

function visibleReason(option: ComboboxOption) {
  return option.disabled ? option.disabledReason?.trim() : undefined;
}

function localSuggestions(
  { options, searchMode, ignoreAccents }: ComboboxSource,
  query?: string,
): Suggestions {
  if (!query) return groupSuggestions(options);
  if (searchMode === 'words') {
    const terms = query.split(/\s+/);
    const matchers = terms.map((word) => createHighlightMatcher(word, { ignoreAccents }));
    const results = groupSuggestions(options, (option) => {
      const { group, label, description, keywords } = option;
      const fields = [group, label, description, keywords, visibleReason(option)];
      return matchers.every((matcher) => fields.some((text) => text && matcher.test(text)));
    });
    return { ...results, terms };
  }

  if (ignoreAccents) {
    const matcher = createHighlightMatcher(query, { ignoreAccents });
    return groupSuggestions(
      options,
      ({ label, keywords = '' }) => matcher.test(label) || matcher.test(keywords),
    );
  }

  const term = query.toLocaleLowerCase();
  return groupSuggestions(
    options,
    ({ label, keywords = '' }) =>
      label.toLocaleLowerCase().includes(term) || keywords.toLocaleLowerCase().includes(term),
  );
}

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : undefined;

function isTooShort(term: string, minimum: number) {
  const characters = (graphemes?.segment(term) ?? term)[Symbol.iterator]();
  for (let count = 0; count < minimum; count++) {
    if (characters.next().done) return true;
  }
  return false;
}

export function useSuggestions(source: ComboboxSource, query?: string): Suggestions {
  const { options, loadOptions, minQueryLength = 1, debounceMs = 0 } = source;
  const term = query?.trim();
  const tooShort = loadOptions && minQueryLength > 1 && isTooShort(term ?? '', minQueryLength);
  const input = debounceMs > 0 ? query : term;
  const search = useMemo(() => {
    const text = input?.trim();
    if (!loadOptions || !text || tooShort) return;
    return { loadOptions, text, debounceMs };
  }, [input, loadOptions, tooShort, debounceMs]);
  const [retry, setRetry] = useState<{ original: typeof search; request: typeof search }>();
  const request = retry && retry.original === search ? retry.request : search;
  const [response, setResponse] = useState<Suggestions & { request: typeof request }>();

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const { signal } = controller;

    const run = async () => {
      try {
        const matches = await request.loadOptions(request.text, signal);
        if (!signal.aborted) setResponse({ request, ...groupSuggestions(matches) });
      } catch {
        if (!signal.aborted) setResponse({ request, matches: [], groups: [], state: 'error' });
      }
    };

    const timer = request.debounceMs > 0 ? setTimeout(run, request.debounceMs) : undefined;
    if (timer === undefined) void run();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [request]);

  if (tooShort) return { ...groupSuggestions(term ? [] : options), state: 'too-short' };
  if (!request) return localSuggestions(source, term);
  if (response?.request !== request) return { matches: [], groups: [], state: 'loading' };
  if (response.state !== 'error') return response;
  return {
    ...response,
    retry: () => setRetry({ original: search, request: { ...request, debounceMs: 0 } }),
  };
}

export function enabledIndex(matches: readonly ComboboxOption[], start: number, step: 1 | -1) {
  let index = start;
  for (let count = 0; count < matches.length; count++) {
    if (index < 0) index = matches.length - 1;
    if (index >= matches.length) index = 0;
    if (!matches[index].disabled) return index;
    index += step;
  }
  return -1;
}

type ResultOptionsProps = {
  results: ResultsSnapshot;
  listId: string;
  unavailableLabel?: string;
  choose: (option: ComboboxOption) => void;
};

export function ResultOptions({ results, listId, unavailableLabel, choose }: ResultOptionsProps) {
  const texts = useTexts('ComboboxOptions', comboboxOptionsTexts, { unavailableLabel });
  const query = results.terms ?? results.query;
  function highlight(text: string) {
    return query ? (
      <Highlight query={query} ignoreAccents={results.ignoreAccents}>
        {text}
      </Highlight>
    ) : (
      text
    );
  }

  return results.groups.map(({ name, options, start }) => {
    const rows = options.map((option, index) => {
      const id = listId + '-' + (start + index);
      const reason = visibleReason(option);
      const labelId = reason ? id + '-label' : undefined;
      const reasonId = reason ? id + '-reason' : undefined;
      return (
        <div
          role="option"
          key={option.value}
          id={id}
          aria-labelledby={labelId}
          aria-describedby={reasonId}
          aria-disabled={option.disabled}
          aria-selected={start + index === results.active}
          onClick={() => choose(option)}
        >
          <span id={labelId}>
            {highlight(option.label)}
            {option.description && <small>{highlight(option.description)}</small>}
          </span>
          {option.disabled && (
            <small id={reasonId} aria-hidden={!reason}>
              {reason && results.terms ? highlight(reason) : reason || texts.unavailableLabel}
            </small>
          )}
        </div>
      );
    });
    if (!name) return rows;
    const heading = listId + '-group-' + start;
    return (
      <div key={name} role="group" aria-labelledby={heading}>
        <h3 role="presentation" id={heading}>
          {results.terms ? highlight(name) : name}
        </h3>
        {rows}
      </div>
    );
  });
}

export type ResultLabels = {
  listLabel?: string;
  unavailableLabel?: string;
  minQueryMessage?: string;
  loadingMessage?: string;
  errorMessage?: string;
  retryLabel?: string;
  emptyMessage?: string;
  formatResults?: (total: number, available: number) => string;
};

export function useResultTexts({ minQueryLength }: ComboboxSource, own: ResultLabels) {
  const texts = useTexts('ComboboxOptions', comboboxOptionsTexts, own);
  const { minQueryMessage } = texts;
  return {
    ...texts,
    formatResults: own.formatResults,
    minQueryMessage:
      typeof minQueryMessage === 'string' ? minQueryMessage : minQueryMessage(minQueryLength ?? 0),
  };
}

type ResultTexts = ReturnType<typeof useResultTexts>;

export function resultMessage(results: Suggestions | undefined, labels: ResultTexts) {
  if (!results) return null;
  if (results.state === 'too-short') return labels.minQueryMessage;
  if (results.state === 'loading') return labels.loadingMessage;
  if (results.state === 'error') return labels.errorMessage;
  const { matches } = results;
  if (!matches.length) return labels.emptyMessage;
  return labels.formatResults?.(
    matches.length,
    matches.reduce((count, option) => (option.disabled ? count : count + 1), 0),
  );
}
