import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { connectPageNumbers } from '@slop2gether/theme/components/pagination.mjs';
import { classes, type ControlProps } from './control.js';
import { Select } from './select.js';
import { useTexts } from './language.js';

type Direction = 'first' | 'previous' | 'next' | 'last';

export type PaginationProps = Omit<ControlProps<'nav'>, 'children'> & {
  'aria-label': string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  pageSize?: {
    value: number;
    options: readonly number[];
    onChange: (size: number) => void;
  };
  showPageNumbers?: boolean;
  pageHref?: (page: number) => string;
  pageLabel?: (page: number) => string;
  labels?: Partial<Record<Direction | 'page' | 'pageSize', string>> & {
    rangeError?: (pageCount: number) => string;
  };
};

export const paginationTexts = {
  first: 'First page',
  previous: 'Previous page',
  next: 'Next page',
  last: 'Last page',
  page: 'Page number, press Enter to go',
  pageSize: 'Items per page',
  pageLabel: (page: number) => `Page ${page}`,
  rangeError: (pageCount: number) => `Enter a whole number from 1 to ${pageCount}.`,
};

function PageSize({
  size,
  locked,
  texts,
}: {
  locked: boolean;
  size: NonNullable<PaginationProps['pageSize']>;
  texts: typeof paginationTexts;
}) {
  const id = useId();
  return (
    <div className="s2g-pagination-size">
      <label htmlFor={id}>{texts.pageSize}</label>
      <Select
        id={id}
        aria-disabled={locked}
        value={size.value}
        onChange={(event) => {
          if (!locked) size.onChange(Number(event.currentTarget.value));
        }}
      >
        {size.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    </div>
  );
}

function PageNumber({
  locked,
  page,
  pageCount,
  onPageChange,
  texts,
}: Pick<PaginationProps, 'page' | 'pageCount' | 'onPageChange'> & {
  locked: boolean;
  texts: typeof paginationTexts;
}) {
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
          aria-disabled={locked}
          readOnly={locked}
          aria-label={texts.page}
          aria-current="page"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          value={draft ?? page}
          style={{ width: `calc(${String(pageCount).length}ch + var(--s2g-space-5))` }}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            if (!locked) edit(event.currentTarget.value);
          }}
          onBlur={() => edit()}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || !['Enter', 'Escape'].includes(event.key)) return;
            if (event.key === 'Escape' && draft === undefined) return;
            event.preventDefault();
            event.stopPropagation();
            const field = event.currentTarget;
            if (event.key === 'Enter') {
              if (locked) return;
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
            {texts.rangeError(pageCount)}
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

type PageControlProps = Pick<PaginationProps, 'pageHref' | 'onPageChange'> & {
  target: number;
  label: string;
  current?: boolean;
  unavailable?: boolean;
  children: ReactNode;
};

function PageControl({
  target,
  label,
  current,
  unavailable,
  children,
  pageHref,
  onPageChange,
}: PageControlProps) {
  const props = {
    'aria-label': label,
    'aria-current': current ? ('page' as const) : undefined,
    'aria-disabled': unavailable,
    children,
  };

  function activate() {
    if (!current && !unavailable) onPageChange(target);
  }

  if (!pageHref) return <button {...props} type="button" onClick={activate} />;
  return (
    <a
      {...props}
      href={unavailable ? undefined : pageHref(target)}
      role={unavailable ? 'link' : undefined}
      tabIndex={unavailable ? 0 : undefined}
      onClick={(event) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        activate();
      }}
    />
  );
}

function PageNumbers({
  locked,
  page,
  pageCount,
  onPageChange,
  pageHref,
  texts,
}: Pick<PaginationProps, 'page' | 'pageCount' | 'onPageChange' | 'pageHref'> & {
  locked: boolean;
  texts: typeof paginationTexts;
}) {
  const pages = useRef<HTMLSpanElement>(null);
  useClientLayoutEffect(() => connectPageNumbers(pages.current!), [!!pageHref]);
  return (
    <span ref={pages} className="s2g-pagination-pages">
      <span>
        {pageItems(page, pageCount).map((item) =>
          typeof item === 'number' ? (
            <PageControl
              key={item}
              target={item}
              current={item === page}
              unavailable={locked}
              label={texts.pageLabel(item)}
              pageHref={pageHref}
              onPageChange={onPageChange}
            >
              {item}
            </PageControl>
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
  {
    page,
    pageCount,
    onPageChange,
    labels,
    pageSize,
    showPageNumbers,
    pageLabel,
    pageHref,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('Pagination', paginationTexts, { ...labels, pageLabel });
  if (!Number.isSafeInteger(pageCount) || pageCount < 1) return null;
  if (pageCount === 1 && !pageSize) return null;
  const current = Number.isSafeInteger(page) ? Math.min(pageCount, Math.max(1, page)) : 1;

  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';

  function arrow(direction: Direction, target: number) {
    const unavailable = target < 1 || target > pageCount || target === current;
    const edge = direction === 'first' || direction === 'last';
    return (
      <PageControl
        target={target}
        unavailable={locked || unavailable}
        label={texts[direction]}
        pageHref={pageHref}
        onPageChange={onPageChange}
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
      </PageControl>
    );
  }

  const controls = (
    <>
      {arrow('first', 1)}
      {arrow('previous', current - 1)}
      {showPageNumbers && (
        <PageNumbers
          locked={locked}
          page={current}
          pageCount={pageCount}
          onPageChange={onPageChange}
          texts={texts}
          pageHref={pageHref}
        />
      )}
      <PageNumber
        locked={locked}
        page={current}
        pageCount={pageCount}
        onPageChange={onPageChange}
        texts={texts}
      />
      {arrow('next', current + 1)}
      {arrow('last', pageCount)}
    </>
  );

  return (
    <nav {...props} className={classes('s2g-pagination', className)} ref={ref}>
      {pageSize && <PageSize locked={locked} size={pageSize} texts={texts} />}
      {pageCount > 1 &&
        (pageSize ? <div className="s2g-pagination-controls">{controls}</div> : controls)}
    </nav>
  );
});
