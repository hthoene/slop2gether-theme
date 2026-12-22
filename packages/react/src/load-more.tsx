'use client';

import { forwardRef, useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Notice } from './notice.js';
import { useTexts } from './language.js';

export const loadMoreTexts = {
  load: 'Load more',
  retry: 'Try again',
  error: 'Could not load more results',
};

export type LoadMoreProps = Omit<ControlProps<'div'>, 'children'> & {
  'aria-label': string;
  items: readonly { id: string; content: ReactNode }[];
  state: 'ready' | 'loading' | 'error' | 'complete';
  message: string;
  onLoadMore: () => void;
  labels?: Partial<typeof loadMoreTexts>;
};

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const LoadMore = forwardRef<HTMLDivElement, LoadMoreProps>(function LoadMore(
  {
    'aria-label': label,
    items,
    state,
    message,
    onLoadMore,
    labels: customLabels,
    className,
    ...props
  },
  ref,
) {
  const labels = useTexts('LoadMore', loadMoreTexts, customLabels);
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const next = useRef<number | null>(null);
  const loading = state === 'loading';
  const failed = state === 'error';

  useFocusEffect(() => {
    if (loading || next.current === null) return;
    const firstNew = list.current?.children[next.current];
    next.current = null;
    if (!failed && firstNew instanceof HTMLElement) firstNew.focus({ preventScroll: true });
  }, [items.length, loading, failed]);

  return (
    <div {...props} className={classes('s2g-load-more', className)} ref={ref}>
      <ul ref={list} id={id} role="list" aria-label={label}>
        {items.map(({ id, content }) => (
          <li key={id} tabIndex={-1}>
            {content}
          </li>
        ))}
      </ul>
      {state !== 'complete' && (
        <Button
          aria-controls={id}
          aria-describedby={`${id}-status`}
          aria-disabled={loading || props['aria-disabled']}
          aria-busy={loading}
          onClick={(event) => {
            if (event.currentTarget.matches(':focus')) next.current = items.length;
            onLoadMore();
          }}
          onBlur={() => {
            next.current = null;
          }}
        >
          <span aria-hidden={failed}>{labels.load}</span>
          <span aria-hidden={!failed}>{labels.retry}</span>
        </Button>
      )}
      <div id={`${id}-status`} role="status" aria-atomic="true">
        {failed ? (
          <Notice variant="error" label={labels.error}>
            {message}
          </Notice>
        ) : (
          message
        )}
      </div>
    </div>
  );
});
