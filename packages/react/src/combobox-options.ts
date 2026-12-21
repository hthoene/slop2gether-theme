import { useEffect, useMemo, useState } from 'react';

export type ComboboxOption = { value: string; label: string };
export type ComboboxSource = {
  options: readonly ComboboxOption[];
  loadOptions?: (query: string, signal: AbortSignal) => Promise<readonly ComboboxOption[]>;
};

type Suggestions = {
  matches: readonly ComboboxOption[];
  state?: 'loading' | 'error';
};

export type ResultsSnapshot = Suggestions & { active: number };

export function useSuggestions(
  { options, loadOptions }: ComboboxSource,
  query?: string,
): Suggestions {
  const term = query?.trim();
  const request = useMemo(
    () => (loadOptions && term ? (signal: AbortSignal) => loadOptions(term, signal) : undefined),
    [term, loadOptions],
  );
  const [response, setResponse] = useState<Suggestions & { request: typeof request }>();

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const { signal } = controller;

    const run = async () => {
      try {
        const matches = await request(signal);
        if (!signal.aborted) setResponse({ request, matches });
      } catch {
        if (!signal.aborted) setResponse({ request, matches: [], state: 'error' });
      }
    };

    void run();
    return () => controller.abort();
  }, [request]);

  if (!term) return { matches: options };
  if (request) return response?.request === request ? response : { matches: [], state: 'loading' };
  const lower = term.toLocaleLowerCase();
  return { matches: options.filter(({ label }) => label.toLocaleLowerCase().includes(lower)) };
}

export type ResultLabels = {
  listLabel?: string;
  loadingMessage?: string;
  errorMessage?: string;
  emptyMessage?: string;
};

export function resultMessage(results: Suggestions | undefined, labels: ResultLabels) {
  if (!results || results.matches.length) return null;
  if (results.state === 'loading') return labels.loadingMessage ?? 'Loading suggestions…';
  if (results.state === 'error')
    return labels.errorMessage ?? 'Could not load suggestions. Try again.';
  return labels.emptyMessage ?? 'No matches. Try a different search.';
}
