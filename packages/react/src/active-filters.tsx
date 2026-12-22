'use client';

import { forwardRef, type RefObject, useRef } from 'react';
import { useFilterDisclosure, type FilterDisclosureOptions } from './filter-disclosure.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const activeFiltersTexts = {
  moreLabel: (count: number) => (count === 1 ? 'Show 1 more filter' : `Show ${count} more filters`),
  collapseLabel: 'Show fewer filters',
  fixedLabel: (filter: { label: string }) => `Fixed: ${filter.label}`,
  removeLabel: (filter: { label: string }) => `Remove filter: ${filter.label}`,
  clearAllLabel: 'Clear all filters',
  clearOptionalLabel: 'Clear optional filters',
};

export type ActiveFilter = {
  id: string;
  label: string;
  fixed?: boolean;
};

export type ActiveFiltersProps = Omit<ControlProps<'ul'>, 'children'> &
  Partial<FilterDisclosureOptions> & {
    'aria-label': string;
    filters: readonly ActiveFilter[];
    readOnly?: boolean;
    onRemove: (id: string) => void;
    onClearAll?: (remaining: ActiveFilter[]) => void;
    fixedLabel?: (filter: ActiveFilter) => string;
    clearAllLabel?: string;
    emptyFocusRef: RefObject<HTMLElement | null>;
    removeLabel?: (filter: ActiveFilter) => string;
  };

function removalTarget(filters: readonly ActiveFilter[], index: number, visible: number) {
  return (
    filters.slice(index + 1, visible + 1).find((filter) => !filter.fixed) ??
    filters
      .slice(0, index)
      .reverse()
      .find((filter) => !filter.fixed)
  );
}

export const ActiveFilters = forwardRef<HTMLUListElement, ActiveFiltersProps>(
  function ActiveFilters(
    {
      filters,
      readOnly,
      maxVisible,
      moreLabel,
      collapseLabel,
      onRemove,
      onClearAll,
      clearAllLabel,
      fixedLabel,
      emptyFocusRef,
      removeLabel,
      className,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('ActiveFilters', activeFiltersTexts, {
      moreLabel,
      collapseLabel,
      fixedLabel,
      removeLabel,
    });
    const focusFilter = useRef<string | null>(null);
    const { visibleCount, withToggle, toggle, collapse } = useFilterDisclosure(filters.length, {
      maxVisible,
      moreLabel: texts.moreLabel,
      collapseLabel: texts.collapseLabel,
    });
    if (!filters.length) return null;
    const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
    const fixed = filters.filter((filter) => filter.fixed);

    function remove(filter: ActiveFilter, index: number) {
      if (locked) return;
      const target = removalTarget(filters, index, visibleCount);
      if (target) focusFilter.current = target.id;
      else if (filters.length - fixed.length > 1) toggle.current?.focus();
      else emptyFocusRef.current?.focus();
      onRemove(filter.id);
    }

    const items = filters.slice(0, visibleCount).map((filter, index) => (
      <li key={`filter-${filter.id}`}>
        {filter.fixed ? (
          <span data-fixed="">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="7" width="10" height="7" rx="1.5" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            <span dir="auto">{texts.fixedLabel(filter)}</span>
          </span>
        ) : readOnly ? (
          <span data-readonly="" dir="auto">
            {filter.label}
          </span>
        ) : (
          <button
            type="button"
            ref={(button) => {
              if (button && focusFilter.current === filter.id) {
                focusFilter.current = null;
                button.focus();
              }
            }}
            aria-label={texts.removeLabel(filter)}
            aria-disabled={locked || undefined}
            onClick={() => remove(filter, index)}
          >
            <span dir="auto">{filter.label}</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </li>
    ));
    return (
      <ul {...props} className={classes('s2g-active-filters', className)} role="list" ref={ref}>
        {withToggle(items)}
        {!readOnly && onClearAll && fixed.length < filters.length && (
          <li>
            <button
              type="button"
              data-clear-all=""
              aria-disabled={locked || undefined}
              onClick={() => {
                if (locked) return;
                collapse();
                emptyFocusRef.current?.focus();
                onClearAll(fixed);
              }}
            >
              {clearAllLabel ?? (fixed.length ? texts.clearOptionalLabel : texts.clearAllLabel)}
            </button>
          </li>
        )}
      </ul>
    );
  },
);
