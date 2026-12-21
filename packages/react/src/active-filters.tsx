import { forwardRef, type RefObject, useRef, useState } from 'react';
import { classes, type ControlProps } from './control.js';

export type ActiveFilter = {
  id: string;
  label: string;
  fixed?: boolean;
};

export type ActiveFiltersProps = Omit<ControlProps<'ul'>, 'children'> & {
  'aria-label': string;
  filters: readonly ActiveFilter[];
  maxVisible?: number;
  moreLabel?: (count: number) => string;
  collapseLabel?: string;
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

function defaultMoreLabel(count: number) {
  return count === 1 ? 'Show 1 more filter' : `Show ${count} more filters`;
}

export const ActiveFilters = forwardRef<HTMLUListElement, ActiveFiltersProps>(
  function ActiveFilters(
    {
      filters,
      maxVisible = filters.length,
      moreLabel = defaultMoreLabel,
      collapseLabel = 'Show fewer filters',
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
    const [expanded, setExpanded] = useState(false);
    const focusFilter = useRef<string | null>(null);
    const toggle = useRef<HTMLButtonElement>(null);
    const limit = Number.isSafeInteger(maxVisible) && maxVisible > 0 ? maxVisible : filters.length;
    const extra = filters.length - limit;
    if (expanded && extra <= 0) setExpanded(false);
    if (!filters.length) return null;
    const visible = expanded || extra <= 0 ? filters : filters.slice(0, limit);
    const fixed = filters.filter((filter) => filter.fixed);

    function remove(filter: ActiveFilter, index: number) {
      const target = removalTarget(filters, index, visible.length);
      if (target) focusFilter.current = target.id;
      else if (filters.length - fixed.length > 1) toggle.current?.focus();
      else emptyFocusRef.current?.focus();
      onRemove(filter.id);
    }

    const items = visible.map((filter, index) => (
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
            <span dir="auto">{fixedLabel?.(filter) ?? `Fixed: ${filter.label}`}</span>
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
            aria-label={removeLabel?.(filter) ?? `Remove filter: ${filter.label}`}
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
    if (extra > 0) {
      items.splice(
        limit,
        0,
        <li key="toggle" role="none">
          <button
            type="button"
            ref={toggle}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <span aria-hidden={expanded}>{moreLabel(extra)}</span>
            <span aria-hidden={!expanded}>{collapseLabel}</span>
          </button>
        </li>,
      );
    }

    return (
      <ul {...props} className={classes('s2g-active-filters', className)} role="list" ref={ref}>
        {items}
        {onClearAll && fixed.length < filters.length && (
          <li role="none">
            <button
              type="button"
              data-clear-all=""
              onClick={() => {
                setExpanded(false);
                emptyFocusRef.current?.focus();
                onClearAll(fixed);
              }}
            >
              {clearAllLabel ?? (fixed.length ? 'Clear optional filters' : 'Clear all filters')}
            </button>
          </li>
        )}
      </ul>
    );
  },
);
