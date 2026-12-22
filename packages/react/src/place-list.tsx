'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

export type PlaceCategory = { id: string; label: string; icon: ReactNode };

export type MapPlace = {
  id: string;
  name: string;
  category: string;
  /** Position in the coordinates of the drawing. */
  x: number;
  y: number;
  /** Further words that the search should find. */
  keywords?: string;
  summary?: ReactNode;
  details?: ReactNode;
};

type PlaceListProps = {
  label: string;
  places: readonly MapPlace[];
  categories: readonly PlaceCategory[];
  value: string | null;
  visible?: boolean;
  onPick: (id: string | null) => void;
};

function scrollFrame(row: HTMLElement) {
  return row.closest<HTMLElement>('.s2g-dialog-body, [data-list]')!;
}

function reveal(row: HTMLElement, toTop: boolean) {
  const scroller = scrollFrame(row);
  const frame = scroller.getBoundingClientRect();
  const rect = row.getBoundingClientRect();
  if (toTop || rect.top < frame.top || rect.height > frame.height) {
    scroller.scrollTop += rect.top - frame.top;
  } else if (rect.bottom > frame.bottom) scroller.scrollTop += rect.bottom - frame.bottom;
}

export function PlaceList(props: PlaceListProps) {
  const { label, places, categories, value, visible = true, onPick } = props;
  const current = useRef<HTMLLIElement>(null);
  const clicked = useRef<{ row: HTMLElement; top: number }>(undefined);

  useLayoutEffect(() => {
    const origin = clicked.current;
    if (origin) {
      // Details closing above must not move the row away from the pointer.
      const { row, top } = origin;
      scrollFrame(row).scrollTop += row.getBoundingClientRect().top - top;
      clicked.current = undefined;
    }
    // A choice on the map starts the sheet with its details.
    const row = current.current;
    if (row && visible) reveal(row, !origin && !!row.closest('dialog'));
  }, [value, visible]);

  return (
    <ul role="list" aria-label={label}>
      {places.map((place) => {
        const selected = place.id === value;
        return (
          <li key={place.id} ref={selected ? current : undefined}>
            <button
              type="button"
              data-row={place.id}
              aria-pressed={place.details ? undefined : selected}
              aria-expanded={place.details ? selected : undefined}
              onClick={({ currentTarget: row }) => {
                clicked.current = { row, top: row.getBoundingClientRect().top };
                onPick(selected ? null : place.id);
              }}
            >
              <span data-symbol="" aria-hidden="true">
                {categories.find(({ id }) => id === place.category)?.icon}
              </span>
              <strong>{place.name}</strong>
              <span data-summary="">
                <span>{categories.find(({ id }) => id === place.category)?.label}</span>
                {place.summary && <span>{place.summary}</span>}
              </span>
            </button>
            {selected && place.details && <div data-details="">{place.details}</div>}
          </li>
        );
      })}
    </ul>
  );
}
