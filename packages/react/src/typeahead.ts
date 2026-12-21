import type { KeyboardEvent } from 'react';

type Search = { prefix: string; time: number };

export function matchLabel<T>(
  rows: T[],
  index: number,
  event: KeyboardEvent,
  search: Search,
  getLabel: (row: T) => string | null | undefined,
) {
  const letter = event.key.toLocaleLowerCase();
  const previous = event.timeStamp - search.time < 600 ? search.prefix : '';
  search.prefix = previous === letter ? letter : previous + letter;
  search.time = event.timeStamp;
  const start = index + (search.prefix === letter ? 1 : 0);
  for (let offset = 0; offset < rows.length; offset++) {
    const row = rows[(start + offset) % rows.length];
    if (getLabel(row)?.toLocaleLowerCase().startsWith(search.prefix)) return row;
  }
}
