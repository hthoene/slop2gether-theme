export type HighlightQuery = string | readonly string[];
export type HighlightOptions = { ignoreAccents?: boolean };
export type HighlightPart = { text: string; match: boolean };

export function highlightPattern(query: HighlightQuery): RegExp;
export function createHighlightMatcher(
  query: HighlightQuery,
  options?: HighlightOptions,
): {
  test(text: string): boolean;
  split(text: string): HighlightPart[];
};
export function splitHighlights(
  text: string,
  query: HighlightQuery,
  options?: HighlightOptions,
): HighlightPart[];
