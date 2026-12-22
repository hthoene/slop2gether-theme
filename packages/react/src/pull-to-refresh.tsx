'use client';

import { forwardRef, useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const pullToRefreshTexts = {
  idle: 'Pull down to refresh',
  pulling: 'Keep pulling',
  ready: 'Release to refresh',
  refreshing: 'Refreshing…',
  success: 'Updated',
  error: 'Refresh failed',
  refresh: 'Refresh',
  retry: 'Retry',
};

export type PullToRefreshProps = ControlProps<'div'> & {
  label: string;
  onRefresh: () => Promise<void>;
  threshold?: number;
  labels?: Partial<typeof pullToRefreshTexts>;
};

type Pull = { x: number; y: number; id: number; ready: boolean };

function pullOrigin({
  currentTarget,
  target,
  touches,
  defaultPrevented,
}: ReactTouchEvent<HTMLDivElement>): Pull | undefined {
  if (defaultPrevented || touches.length !== 1 || currentTarget.scrollTop > 0) return;
  if (
    target instanceof Element &&
    target.closest('input, textarea, select, button, [contenteditable]')
  ) {
    return;
  }
  const { clientX: x, clientY: y, identifier: id } = touches[0];
  return { x, y, id, ready: false };
}

function pullDistance(origin: Pull, event: TouchEvent) {
  const touch = event.touches[0];
  if (event.touches.length !== 1 || touch.identifier !== origin.id) return 0;
  const dy = touch.clientY - origin.y;
  return dy > Math.abs(touch.clientX - origin.x) ? dy : 0;
}

function usePull(threshold: number, busy: boolean, refresh: () => void) {
  const viewport = useRef<HTMLDivElement>(null);
  const start = useRef<Pull | undefined>(undefined);
  const [distance, setDistance] = useState(0);

  function cancel() {
    start.current = undefined;
    setDistance(0);
  }

  useEffect(() => {
    const node = viewport.current!;
    function move(event: TouchEvent) {
      const origin = start.current;
      if (!origin) return;
      const dy = pullDistance(origin, event);
      if (!dy || node.scrollTop > 0 || !event.cancelable || event.defaultPrevented) {
        return cancel();
      }
      event.preventDefault();
      origin.ready = dy >= threshold;
      setDistance(Math.min(dy, threshold));
    }

    // React delegates touchmove passively. Only cancel a downward drag at the top.
    node.addEventListener('touchmove', move, { passive: false });
    return () => node.removeEventListener('touchmove', move);
  }, [threshold]);

  function begin(event: ReactTouchEvent<HTMLDivElement>) {
    cancel();
    if (!busy) start.current = pullOrigin(event);
  }

  function end(event: ReactTouchEvent<HTMLDivElement>) {
    const ready = start.current?.ready && event.currentTarget.scrollTop <= 0;
    cancel();
    if (ready && !event.touches.length) refresh();
  }

  return {
    distance,
    cancel,
    events: { ref: viewport, onTouchStart: begin, onTouchEnd: end, onTouchCancel: cancel },
  };
}

type Result = 'idle' | 'refreshing' | 'success' | 'error';

type RefreshBarProps = {
  state: Result | 'pulling' | 'ready';
  progress: number;
  messages: typeof pullToRefreshTexts;
  refresh: () => void;
};

function RefreshBar({ state, progress, messages, refresh }: RefreshBarProps) {
  const busy = state === 'refreshing';
  return (
    <div
      className="s2g-pull-to-refresh-bar"
      style={{ '--s2g-pull-progress': progress } as React.CSSProperties}
    >
      <span role="status">
        {state === 'error' && (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5m0 3v.1" />
          </svg>
        )}
        {messages[state]}
      </span>
      <Button aria-disabled={busy} aria-busy={busy} onClick={refresh}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 5v5h-5m-11 9v-5h5M20 10a8.25 8.25 0 0 0-15-2m-1 6a8.25 8.25 0 0 0 15 2" />
        </svg>
        <span>{state === 'error' ? messages.retry : messages.refresh}</span>
      </Button>
    </div>
  );
}

export const PullToRefresh = forwardRef<HTMLDivElement, PullToRefreshProps>(function PullToRefresh(
  { label, labels, threshold, onRefresh, children, className, ...props },
  ref,
) {
  const messages = useTexts('PullToRefresh', pullToRefreshTexts, labels);
  const [result, setResult] = useState<Result>('idle');
  const pending = useRef(false);
  const busy = result === 'refreshing';
  const limit = threshold && Number.isFinite(threshold) && threshold > 0 ? threshold : 72;
  const { distance, events, cancel } = usePull(limit, busy, refresh);
  const state = distance >= limit ? 'ready' : distance > 0 ? 'pulling' : result;

  async function refresh() {
    if (pending.current) return;
    pending.current = true;
    cancel();
    setResult('refreshing');
    try {
      await onRefresh();
      setResult('success');
    } catch {
      setResult('error');
    } finally {
      pending.current = false;
    }
  }

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-pull-to-refresh', className)}
      data-state={state}
    >
      <RefreshBar state={state} progress={distance / limit} messages={messages} refresh={refresh} />
      <div
        {...events}
        className="s2g-pull-to-refresh-list"
        role="region"
        aria-label={label}
        aria-busy={busy}
        tabIndex={0}
      >
        {children}
      </div>
    </div>
  );
});
