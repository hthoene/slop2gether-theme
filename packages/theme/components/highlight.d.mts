export type HighlightQuery = string | readonly string[];
export function highlightPattern(query: HighlightQuery): RegExp;
export function splitHighlights(
  text: string,
  query: HighlightQuery,
): { text: string; match: boolean }[];
