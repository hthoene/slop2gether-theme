import { forwardRef, useState } from 'react';
import { classes, type ControlProps } from './control.js';

type Direction = 'first' | 'previous' | 'next' | 'last';

export type PaginationProps = Omit<ControlProps<'nav'>, 'children'> & {
  'aria-label': string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  labels?: Partial<Record<Direction | 'page', string>>;
};

const defaults = {
  first: 'First page',
  previous: 'Previous page',
  next: 'Next page',
  last: 'Last page',
  page: 'Page number, press Enter to go',
};

function PageNumber({
  page,
  pageCount,
  onPageChange,
  labels,
}: Pick<PaginationProps, 'page' | 'pageCount' | 'onPageChange' | 'labels'>) {
  const [draft, setDraft] = useState<string>();
  return (
    <span dir="ltr">
      <input
        type="number"
        inputMode="numeric"
        enterKeyHint="go"
        min={1}
        max={pageCount}
        required
        aria-label={labels?.page ?? defaults.page}
        aria-current="page"
        value={draft ?? page}
        style={{ width: `calc(${String(pageCount).length}ch + var(--s2g-space-5))` }}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={() => setDraft(undefined)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || !['Enter', 'Escape'].includes(event.key)) return;
          if (event.key === 'Escape' && draft === undefined) return;
          event.preventDefault();
          event.stopPropagation();
          const field = event.currentTarget;
          if (event.key === 'Enter') {
            if (!field.reportValidity()) return;
            if (field.valueAsNumber !== page) onPageChange(field.valueAsNumber);
          }
          setDraft(undefined);
          field.select();
        }}
      />
      <span>/ {pageCount}</span>
    </span>
  );
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageCount, onPageChange, labels, className, ...props },
  ref,
) {
  if (!Number.isSafeInteger(pageCount) || pageCount < 2) return null;
  const current = Number.isSafeInteger(page) ? Math.min(pageCount, Math.max(1, page)) : 1;

  function button(direction: Direction, target: number) {
    const unavailable = target < 1 || target > pageCount || target === current;
    const edge = direction === 'first' || direction === 'last';
    return (
      <button
        type="button"
        aria-label={labels?.[direction] ?? defaults[direction]}
        aria-disabled={unavailable}
        onClick={() => {
          if (!unavailable) onPageChange(target);
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 3.5 10.5 8 6 12.5" />
          {edge && <path d="M14 3.5v9" />}
        </svg>
      </button>
    );
  }

  return (
    <nav {...props} className={classes('s2g-pagination', className)} ref={ref}>
      {button('first', 1)}
      {button('previous', current - 1)}
      <PageNumber
        page={current}
        pageCount={pageCount}
        onPageChange={onPageChange}
        labels={labels}
      />
      {button('next', current + 1)}
      {button('last', pageCount)}
    </nav>
  );
});
