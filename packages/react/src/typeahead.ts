import type { KeyboardEvent } from 'react';
import { foldAccents } from '@slop2gether/theme/components/highlight.mjs';

type Search = { prefix: string; time: number };

export function matchLabel<T>(
  rows: T[],
  index: number,
  event: KeyboardEvent,
  search: Search,
  getLabel: (row: T) => string | null | undefined,
  ignoreAccents = false,
) {
  const prepare = (text: string) => (ignoreAccents ? foldAccents(text) : text).toLocaleLowerCase();
  const letter = prepare(event.key);
  if (!letter) return;
  const previous = event.timeStamp - search.time < 600 ? search.prefix : '';
  search.prefix = previous === letter ? letter : previous + letter;
  search.time = event.timeStamp;
  const start = index + (search.prefix === letter ? 1 : 0);
  for (let offset = 0; offset < rows.length; offset++) {
    const row = rows[(start + offset) % rows.length];
    const label = getLabel(row);
    if (label && prepare(label).startsWith(search.prefix)) return row;
  }
}
