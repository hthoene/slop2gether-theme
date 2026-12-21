import { forwardRef, type RefObject } from 'react';
import { classes, type ControlProps } from './control.js';

export type ActiveFilter = {
  id: string;
  label: string;
  fixed?: boolean;
};

export type ActiveFiltersProps = Omit<ControlProps<'ul'>, 'children'> & {
  'aria-label': string;
  filters: readonly ActiveFilter[];
  onRemove: (id: string) => void;
  onClearAll?: (remaining: ActiveFilter[]) => void;
  fixedLabel?: (filter: ActiveFilter) => string;
  clearAllLabel?: string;
  emptyFocusRef: RefObject<HTMLElement | null>;
  removeLabel?: (filter: ActiveFilter) => string;
};

function removalTarget(button: HTMLButtonElement) {
  const buttons = Array.from(
    button.closest('ul')!.querySelectorAll<HTMLButtonElement>('button:not([data-clear-all])'),
  );
  const index = buttons.indexOf(button);
  return buttons[index + 1] ?? buttons[index - 1];
}

export const ActiveFilters = forwardRef<HTMLUListElement, ActiveFiltersProps>(
  function ActiveFilters(
    {
      filters,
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
    if (!filters.length) return null;
    const fixed = filters.filter((filter) => filter.fixed);

    return (
      <ul {...props} className={classes('s2g-active-filters', className)} role="list" ref={ref}>
        {filters.map((filter) => (
          <li key={filter.id}>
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
                aria-label={removeLabel?.(filter) ?? `Remove filter: ${filter.label}`}
                onClick={(event) => {
                  const target = removalTarget(event.currentTarget) ?? emptyFocusRef.current;
                  target?.focus();
                  onRemove(filter.id);
                }}
              >
                <span dir="auto">{filter.label}</span>
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                  <path d="M4 4l8 8M12 4l-8 8" strokeWidth="1.75" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </li>
        ))}
        {onClearAll && fixed.length < filters.length && (
          <li role="none">
            <button
              type="button"
              data-clear-all=""
              onClick={() => {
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
