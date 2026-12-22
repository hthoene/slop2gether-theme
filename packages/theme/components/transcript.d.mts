export type TranscriptTexts = Record<
  'search' | 'clear' | 'noMatches' | 'previous' | 'next' | 'follow',
  string
> & {
  jump: (time: string) => string;
  matches: (current: number, total: number) => string;
};

export const transcriptTexts: TranscriptTexts;

export function connectTranscript(
  root: HTMLElement,
  media: HTMLMediaElement,
  options?: { labels?: Partial<TranscriptTexts>; follow?: boolean },
): {
  /** Call after the rows change. Keeps the search and the current position. */
  refresh: () => void;
  disconnect: () => void;
};
