'use client';

import { forwardRef, useRef, useState, type PointerEvent } from 'react';
import { classes, type ControlProps } from './control.js';

type Bounds = { x: number; y: number; width: number; height: number };

export type MarqueeItem = Bounds & { id: string };

export type SelectionMarqueeProps = Omit<ControlProps<'div'>, 'onChange'> & {
  width: number;
  height: number;
  items: readonly MarqueeItem[];
  disabled?: boolean;
  onPreview: (ids: string[] | null) => void;
  onChange: (ids: string[]) => void;
};

function enclosed(items: readonly MarqueeItem[], box: Bounds) {
  return items
    .filter(
      ({ x, y, width, height }) =>
        x >= box.x &&
        y >= box.y &&
        x + width <= box.x + box.width &&
        y + height <= box.y + box.height,
    )
    .map(({ id }) => id);
}

export const SelectionMarquee = forwardRef<HTMLDivElement, SelectionMarqueeProps>(
  function SelectionMarquee(
    { width, height, items, disabled, onPreview, onChange, children, className, ...props },
    ref,
  ) {
    const start = useRef<{ id: number; x: number; y: number } | null>(null);
    const [box, setBox] = useState<Bounds | null>(null);

    function point(
      event: PointerEvent<HTMLDivElement>,
      area = event.currentTarget.getBoundingClientRect(),
    ) {
      return {
        x: ((event.clientX - area.left) / area.width) * width,
        y: ((event.clientY - area.top) / area.height) * height,
      };
    }

    function cancel() {
      if (!start.current) return;
      start.current = null;
      setBox(null);
      onPreview(null);
    }

    function track(event: PointerEvent<HTMLDivElement>, finish: boolean) {
      const from = start.current;
      if (!from || from.id !== event.pointerId) return;
      const area = event.currentTarget.getBoundingClientRect();
      const to = point(event, area);
      const next = {
        x: Math.min(from.x, to.x),
        y: Math.min(from.y, to.y),
        width: Math.abs(to.x - from.x),
        height: Math.abs(to.y - from.y),
      };
      const active =
        !disabled &&
        next.width * area.width >= 3 * width &&
        next.height * area.height >= 3 * height;
      if (finish) {
        cancel();
        if (active) onChange(enclosed(items, next));
      } else {
        setBox(active ? next : null);
        onPreview(active ? enclosed(items, next) : null);
      }
    }

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-selection-marquee', className)}
        data-disabled={disabled || undefined}
        tabIndex={-1}
        onPointerDown={(event) => {
          if (disabled || start.current || !event.isPrimary || event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = { id: event.pointerId, ...point(event) };
        }}
        onPointerMove={(event) => track(event, false)}
        onPointerUp={(event) => track(event, true)}
        onPointerCancel={(event) => {
          if (start.current?.id === event.pointerId) cancel();
        }}
        onLostPointerCapture={(event) => {
          if (start.current?.id === event.pointerId && event.target === event.currentTarget)
            cancel();
        }}
        onBlur={cancel}
        onKeyDown={(event) => {
          if (!start.current) return;
          event.stopPropagation();
          if (event.key === 'Escape') cancel();
        }}
      >
        {children}
        {box && (
          <span
            aria-hidden="true"
            data-marquee=""
            style={{
              left: (box.x / width) * 100 + '%',
              top: (box.y / height) * 100 + '%',
              width: (box.width / width) * 100 + '%',
              height: (box.height / height) * 100 + '%',
            }}
          />
        )}
      </div>
    );
  },
);
