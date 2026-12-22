'use client';

import { forwardRef, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';

export const slideNavigatorTexts = {
  earlierLabel: 'Move slide earlier',
  laterLabel: 'Move slide later',
};

export type SlideNavigatorItem = {
  value: string;
  label: string;
  preview: ReactNode;
};

export type SlideNavigatorProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  items: readonly SlideNavigatorItem[];
  value: string;
  onValueChange: (value: string) => void;
  onMove?: (value: string, to: number) => void;
  earlierLabel?: string;
  laterLabel?: string;
};

function useCurrentSlide(index: number, value?: string) {
  const track = useRef<HTMLDivElement>(null);
  const restore = useRef(false);
  useLayoutEffect(() => {
    const row = track.current;
    const current = row?.children[index] as HTMLButtonElement | undefined;
    if (!row || !current) return;
    if (restore.current) current.focus({ preventScroll: true });
    restore.current = false;

    function reveal() {
      if (!row || !current) return;
      const bounds = row.getBoundingClientRect();
      const rect = current.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(row).paddingTop);
      row.scrollTop +=
        Math.min(0, rect.top - bounds.top - pad) +
        Math.max(0, rect.bottom - bounds.top - row.clientHeight + pad);
      row.scrollLeft +=
        Math.min(0, rect.left - bounds.left - pad) +
        Math.max(0, rect.right - bounds.left - row.clientWidth + pad);
    }

    const observer = new ResizeObserver(reveal);
    observer.observe(row);
    observer.observe(current);
    reveal();
    return () => observer.disconnect();
  }, [index, value]);
  return { track, restore };
}

function step(event: KeyboardEvent) {
  const forward = event.currentTarget.matches(':dir(rtl)') ? -1 : 1;
  switch (event.key) {
    case 'ArrowLeft':
      return -forward;
    case 'ArrowRight':
      return forward;
    case 'ArrowUp':
      return -1;
    case 'ArrowDown':
      return 1;
    default:
      return 0;
  }
}

function useNavigation(
  index: number,
  items: readonly SlideNavigatorItem[],
  disabled: boolean,
  onValueChange: SlideNavigatorProps['onValueChange'],
  onMove: SlideNavigatorProps['onMove'],
) {
  const { track, restore } = useCurrentSlide(index, items[index]?.value);
  function navigate(event: KeyboardEvent<HTMLButtonElement>, from: number) {
    if (disabled || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const delta = step(event);
    if (event.altKey) {
      if (!delta || !onMove) return;
      event.preventDefault();
      if (items[from + delta]) {
        restore.current = true;
        onMove(items[from].value, from + delta);
      }
      return;
    }
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : from + delta;
    if (!delta && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    if (items[to] && to !== from) {
      restore.current = true;
      onValueChange(items[to].value);
    }
  }

  return { track, navigate };
}

function MoveControls({
  index,
  count,
  disabled,
  earlierLabel,
  laterLabel,
  move,
}: {
  index: number;
  count: number;
  disabled: boolean;
  earlierLabel: string;
  laterLabel: string;
  move: (to: number) => void;
}) {
  return (
    <div data-moves>
      {[-1, 1].map((delta) => {
        const name = delta < 0 ? earlierLabel : laterLabel;
        return (
          <IconButton
            key={delta}
            label={name}
            title={name}
            aria-disabled={disabled || index + delta < 0 || index + delta >= count}
            onClick={() => move(index + delta)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={delta < 0 ? 'M12 20V4m-7 7 7-7 7 7' : 'M12 4v16m-7-7 7 7 7-7'} />
            </svg>
          </IconButton>
        );
      })}
      <span role="status" aria-atomic="true">
        {index + 1} / {count}
      </span>
    </div>
  );
}

export const SlideNavigator = forwardRef<HTMLDivElement, SlideNavigatorProps>(
  function SlideNavigator(
    { label, items, value, onValueChange, onMove, earlierLabel, laterLabel, className, ...props },
    ref,
  ) {
    const texts = useTexts('SlideNavigator', slideNavigatorTexts, { earlierLabel, laterLabel });
    const index = Math.max(
      0,
      items.findIndex((item) => item.value === value),
    );
    const current = items[index];
    const dragged = useRef<string | null>(null);
    const disabled = String(props['aria-disabled']) === 'true';
    const movable = onMove && !disabled;
    const { track, navigate } = useNavigation(index, items, disabled, onValueChange, onMove);
    if (!current) return null;

    return (
      <div
        {...props}
        className={classes('s2g-slide-navigator', className)}
        ref={ref}
        role="group"
        aria-label={label}
      >
        <div data-slides ref={track}>
          {items.map((item, position) => (
            <button
              type="button"
              key={item.value}
              value={item.value}
              aria-label={`${position + 1}. ${item.label}`}
              aria-current={position === index || undefined}
              tabIndex={position === index ? 0 : -1}
              onClick={() => {
                if (!disabled && position !== index) onValueChange(item.value);
              }}
              onKeyDown={(event) => navigate(event, position)}
              draggable={!!movable}
              onDragStart={(event) => {
                dragged.current = item.value;
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('application/x-slide', item.value);
              }}
              onDragOver={(event) => {
                if (movable && dragged.current !== null) event.preventDefault();
              }}
              onDrop={(event) => {
                if (!movable || dragged.current === null) return;
                event.preventDefault();
                if (dragged.current !== item.value) onMove?.(dragged.current, position);
                dragged.current = null;
              }}
              onDragEnd={() => {
                dragged.current = null;
              }}
            >
              <span>{position + 1}</span>
              <span aria-hidden="true">{item.preview}</span>
            </button>
          ))}
        </div>
        {onMove && (
          <MoveControls
            index={index}
            count={items.length}
            disabled={disabled}
            earlierLabel={texts.earlierLabel}
            laterLabel={texts.laterLabel}
            move={(to) => onMove(current.value, to)}
          />
        )}
      </div>
    );
  },
);
