import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { connectPageNumbers } from '@slop2gether/theme/components/pagination.mjs';
import { classes, type ControlProps } from './control.js';

type Direction = 'first' | 'previous' | 'next' | 'last';

export type PaginationProps = Omit<ControlProps<'nav'>, 'children'> & {
  'aria-label': string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  showPageNumbers?: boolean;
  pageLabel?: (page: number) => string;
  labels?: Partial<Record<Direction | 'page', string>> & {
    rangeError?: (pageCount: number) => string;
  };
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
  const [invalid, setInvalid] = useState(false);
  const errorId = useId();

  function edit(value?: string) {
    setDraft(value);
    setInvalid(false);
  }

  return (
    <>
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
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          value={draft ?? page}
          style={{ width: `calc(${String(pageCount).length}ch + var(--s2g-space-5))` }}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => edit(event.currentTarget.value)}
          onBlur={() => edit()}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || !['Enter', 'Escape'].includes(event.key)) return;
            if (event.key === 'Escape' && draft === undefined) return;
            event.preventDefault();
            event.stopPropagation();
            const field = event.currentTarget;
            if (event.key === 'Enter') {
              if (!field.validity.valid) {
                setInvalid(true);
                return;
              }
              if (field.valueAsNumber !== page) onPageChange(field.valueAsNumber);
            }
            edit();
            field.select();
          }}
        />
        <span>/ {pageCount}</span>
      </span>
      <span id={errorId} className="s2g-pagination-error" aria-live="polite">
        {invalid && (
          <span className="s2g-notice" data-variant="error" dir="auto">
            {labels?.rangeError?.(pageCount) ?? `Enter a whole number from 1 to ${pageCount}.`}
          </span>
        )}
      </span>
    </>
  );
}

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function pageItems(page: number, count: number) {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, 'end', count];
  if (page >= count - 3) return [1, 'start', count - 4, count - 3, count - 2, count - 1, count];
  return [1, 'start', page - 1, page, page + 1, 'end', count];
}

function PageNumbers({
  page,
  pageCount,
  onPageChange,
  pageLabel = (number) => `Page ${number}`,
}: Pick<PaginationProps, 'page' | 'pageCount' | 'onPageChange' | 'pageLabel'>) {
  const pages = useRef<HTMLSpanElement>(null);
  useClientLayoutEffect(() => connectPageNumbers(pages.current!), []);
  return (
    <span ref={pages} className="s2g-pagination-pages">
      <span>
        {pageItems(page, pageCount).map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              aria-current={item === page ? 'page' : undefined}
              aria-label={pageLabel(item)}
              onClick={() => {
                if (item !== page) onPageChange(item);
              }}
            >
              {item}
            </button>
          ) : (
            <span key={item} aria-hidden="true">
              …
            </span>
          ),
        )}
      </span>
    </span>
  );
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageCount, onPageChange, labels, showPageNumbers, pageLabel, className, ...props },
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
      {showPageNumbers && (
        <PageNumbers
          page={current}
          pageCount={pageCount}
          onPageChange={onPageChange}
          pageLabel={pageLabel}
        />
      )}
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
