'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';

export type SwipeRowProps = ControlProps<'li'> & {
  actions: ReactNode;
  actionsLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type Gesture = { id: number; x: number; y: number; horizontal: boolean };

function useSwipeTrack(gesture: RefObject<Gesture | null>) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = track.current!;
    // A native fling can consume the next tap on the newly revealed action.
    function preventFling(event: TouchEvent) {
      if (gesture.current?.horizontal && event.touches.length === 1 && event.cancelable) {
        event.preventDefault();
      }
    }
    node.addEventListener('touchmove', preventFling, { passive: false });
    return () => node.removeEventListener('touchmove', preventFling);
  }, []);
  return track;
}

function useSwipe(onOpenChange: (open: boolean) => void) {
  const gesture = useRef<Gesture | null>(null);
  const track = useSwipeTrack(gesture);

  function cancel(event: PointerEvent) {
    if (gesture.current?.id === event.pointerId) gesture.current = null;
  }

  return {
    ref: track,
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      if (
        event.target instanceof Element &&
        event.target.closest('button, a, input, select, textarea')
      ) {
        return;
      }
      const { pointerId: id, clientX: x, clientY: y } = event;
      gesture.current = { id, x, y, horizontal: false };
      event.currentTarget.setPointerCapture(id);
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const start = gesture.current;
      if (!start || start.id !== event.pointerId || start.horizontal) return;
      const dx = Math.abs(event.clientX - start.x);
      const dy = Math.abs(event.clientY - start.y);
      if (Math.max(dx, dy) < 8) return;
      if (dx > dy * 1.5) start.horizontal = true;
      else cancel(event);
    },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      const start = gesture.current;
      if (!start || start.id !== event.pointerId) return;
      cancel(event);
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!start.horizontal || Math.abs(dx) < Math.max(32, Math.abs(dy) * 1.5)) return;
      const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
      onOpenChange(rtl ? dx > 0 : dx < 0);
    },
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
  };
}

export const SwipeRow = forwardRef<HTMLLIElement, SwipeRowProps>(function SwipeRow(
  { actions, actionsLabel, open, onOpenChange, children, className, onKeyDown, ...props },
  ref,
) {
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  function change(next: boolean) {
    if (open === next) return;
    toggle.current?.focus({ preventScroll: true });
    onOpenChange(next);
  }
  const swipe = useSwipe(change);

  return (
    <li
      {...props}
      ref={ref}
      className={classes('s2g-swipe-row', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && open && event.key === 'Escape') {
          event.preventDefault();
          change(false);
        }
      }}
    >
      <div className="s2g-swipe-row-track" {...swipe}>
        <div className="s2g-swipe-row-content">{children}</div>
        <div className="s2g-swipe-row-controls">
          <IconButton
            ref={toggle}
            label={actionsLabel}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => onOpenChange(!open)}
          >
            <ActionsIcon open={open} />
          </IconButton>
          <div className="s2g-swipe-row-actions" id={id}>
            {actions}
          </div>
        </div>
      </div>
    </li>
  );
});

function ActionsIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round">
      {open ? (
        <path d="M3 3l10 10M13 3L3 13" strokeWidth="1.5" />
      ) : (
        <path d="M2.5 8h0M8 8h0M13.5 8h0" strokeWidth="2.5" />
      )}
    </svg>
  );
}
