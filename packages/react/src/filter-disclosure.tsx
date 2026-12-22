'use client';

import { type ReactElement, useRef, useState } from 'react';

export type FilterDisclosureOptions = {
  maxVisible?: number;
  moreLabel: (count: number) => string;
  collapseLabel: string;
};

export function useFilterDisclosure(
  count: number,
  { maxVisible = count, moreLabel, collapseLabel }: FilterDisclosureOptions,
) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const limit = Number.isSafeInteger(maxVisible) && maxVisible > 0 ? maxVisible : count;
  const extra = count - limit;
  if (expanded && extra <= 0) setExpanded(false);

  function withToggle(items: ReactElement[]) {
    if (extra > 0) {
      items.splice(
        limit,
        0,
        <li key="toggle">
          <button
            type="button"
            ref={toggle}
            aria-disabled="false"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <span aria-hidden={expanded}>{moreLabel(extra)}</span>
            <span aria-hidden={!expanded}>{collapseLabel}</span>
          </button>
        </li>,
      );
    }
    return items;
  }

  return {
    visibleCount: expanded || extra <= 0 ? count : limit,
    withToggle,
    toggle,
    expand: () => setExpanded(true),
    collapse: () => setExpanded(false),
  };
}
