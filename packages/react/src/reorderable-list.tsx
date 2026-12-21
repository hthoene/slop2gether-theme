import { forwardRef, useEffect, useLayoutEffect, useRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ReorderableListItem = {
  id: string;
  label: string;
};

type Direction = 'up' | 'down';

export type ReorderableListProps = Omit<ControlProps<'ol'>, 'children' | 'start' | 'reversed'> & {
  'aria-label': string;
  items: readonly ReorderableListItem[];
  onReorder: (items: ReorderableListItem[]) => void;
  moveLabel?: (item: ReorderableListItem, direction: Direction) => string;
  moveMessage?: (item: ReorderableListItem, position: number, total: number) => string;
};

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useMoveFeedback(
  items: ReorderableListProps['items'],
  message: ReorderableListProps['moveMessage'],
) {
  const status = useRef<HTMLSpanElement>(null);
  const pending = useRef<{ button: HTMLButtonElement; id: string; to: number } | null>(null);

  useFocusEffect(() => {
    const move = pending.current;
    pending.current = null;
    if (!move || !status.current || items[move.to]?.id !== move.id) return;
    const item = items[move.to];
    const position = move.to + 1;
    move.button.focus({ preventScroll: true });
    move.button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    status.current.textContent =
      message?.(item, position, items.length) ??
      `${item.label} moved to position ${position} of ${items.length}.`;
  }, [items, message]);

  return { status, pending };
}

function MoveButton({
  up,
  label,
  unavailable,
  onMove,
}: {
  up: boolean;
  label: string;
  unavailable: boolean;
  onMove: (button: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={unavailable}
      onClick={(event) => {
        if (!unavailable) onMove(event.currentTarget);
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
        <path d={up ? 'M3 8l5-5 5 5M8 3v10' : 'M3 8l5 5 5-5M8 13V3'} />
      </svg>
    </button>
  );
}

export const ReorderableList = forwardRef<HTMLOListElement, ReorderableListProps>(
  function ReorderableList({ items, onReorder, moveLabel, moveMessage, className, ...props }, ref) {
    const { status, pending } = useMoveFeedback(items, moveMessage);
    if (!items.length) return null;

    function button(index: number, direction: Direction) {
      const item = items[index];
      const up = direction === 'up';
      const to = index + (up ? -1 : 1);
      return (
        <MoveButton
          up={up}
          label={moveLabel?.(item, direction) ?? `Move ${item.label} ${direction}`}
          unavailable={to < 0 || to >= items.length}
          onMove={(button) => {
            const next = [...items];
            next[index] = items[to];
            next[to] = item;
            pending.current = { button, id: item.id, to };
            onReorder(next);
          }}
        />
      );
    }

    return (
      <>
        <ol {...props} className={classes('s2g-reorderable-list', className)} role="list" ref={ref}>
          {items.map(({ id, label }, index) => (
            <li key={id}>
              <span>{index + 1}</span>
              <span>{label}</span>
              <div>
                {button(index, 'up')}
                {button(index, 'down')}
              </div>
            </li>
          ))}
        </ol>
        <span
          className="s2g-reorderable-list-status"
          role="status"
          aria-atomic="true"
          ref={status}
        />
      </>
    );
  },
);
