import { forwardRef, type RefObject } from 'react';
import { classes, type ControlProps } from './control.js';

export type ActiveFilter = {
  id: string;
  label: string;
};

export type ActiveFiltersProps = Omit<ControlProps<'ul'>, 'children'> & {
  'aria-label': string;
  filters: readonly ActiveFilter[];
  onRemove: (id: string) => void;
  emptyFocusRef: RefObject<HTMLElement | null>;
  removeLabel?: (filter: ActiveFilter) => string;
};

export const ActiveFilters = forwardRef<HTMLUListElement, ActiveFiltersProps>(
  function ActiveFilters(
    { filters, onRemove, emptyFocusRef, removeLabel, className, ...props },
    ref,
  ) {
    if (!filters.length) return null;

    return (
      <ul {...props} className={classes('s2g-active-filters', className)} role="list" ref={ref}>
        {filters.map((filter) => (
          <li key={filter.id}>
            <button
              type="button"
              aria-label={removeLabel?.(filter) ?? `Remove filter: ${filter.label}`}
              onClick={(event) => {
                const item = event.currentTarget.parentElement!;
                const neighbor = item.nextElementSibling ?? item.previousElementSibling;
                const target = neighbor?.querySelector('button') ?? emptyFocusRef.current;
                target?.focus();
                onRemove(filter.id);
              }}
            >
              <span dir="auto">{filter.label}</span>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    );
  },
);
