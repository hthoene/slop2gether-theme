'use client';

import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { classes, type ControlProps } from './control.js';
import { DragGrip, useListDrag } from './list-drag.js';
import { useTexts } from './language.js';

export const reorderableListTexts = {
  boundaryLabel: (item: ReorderableListItem, boundary: Boundary) =>
    boundary === 'top' ? `Move ${item.label} to the top` : `Move ${item.label} to the bottom`,
  moveLabel: (item: ReorderableListItem, direction: Direction) =>
    direction === 'up' ? `Move ${item.label} up` : `Move ${item.label} down`,
  moveMessage: (item: ReorderableListItem, position: number, total: number) =>
    `${item.label} moved to position ${position} of ${total}.`,
  fixedLabel: 'Fixed position',
};

export type ReorderableListItem = {
  id: string;
  label: string;
  fixed?: boolean;
};

type Direction = 'up' | 'down';
type Boundary = 'top' | 'bottom';

const shortcuts: Partial<Record<Direction | Boundary, string>> = {
  up: 'Alt+ArrowUp',
  down: 'Alt+ArrowDown',
};

const arrows = {
  top: 'M3 2h10M3 10l5-5 5 5M8 5v9',
  up: 'M3 8l5-5 5 5M8 3v10',
  down: 'M3 8l5 5 5-5M8 13V3',
  bottom: 'M3 14h10M3 6l5 5 5-5M8 11V2',
};

export type ReorderableListProps = Omit<ControlProps<'ol'>, 'children' | 'start' | 'reversed'> & {
  'aria-label': string;
  items: readonly ReorderableListItem[];
  onReorder: (items: ReorderableListItem[]) => void;
  renderLabel?: (item: ReorderableListItem, index: number) => ReactNode;
  fixedLabel?: string;
  variant?: 'framed' | 'plain';
  showMoveButtons?: boolean;
  showBoundaryButtons?: boolean;
  boundaryLabel?: (item: ReorderableListItem, boundary: Boundary) => string;
  moveLabel?: (item: ReorderableListItem, direction: Direction) => string;
  moveMessage?: (item: ReorderableListItem, position: number, total: number) => string;
};

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useReorder(
  items: ReorderableListProps['items'],
  onReorder: ReorderableListProps['onReorder'],
  message: NonNullable<ReorderableListProps['moveMessage']>,
) {
  const status = useRef<HTMLSpanElement>(null);
  const pending = useRef<{ button?: HTMLElement; id: string; to: number } | null>(null);

  useFocusEffect(() => {
    const move = pending.current;
    pending.current = null;
    if (!move || !status.current || items[move.to]?.id !== move.id) return;
    const item = items[move.to];
    const position = move.to + 1;
    move.button?.focus({ preventScroll: true });
    move.button?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    status.current.textContent = message(item, position, items.length);
  }, [items, message]);

  function move(from: number, to: number, button?: HTMLElement) {
    const movable = items.filter((item) => !item.fixed);
    const source = movable.indexOf(items[from]);
    const target = movable.indexOf(items[to]);
    if (source < 0 || target < 0 || source === target) return;
    const [item] = movable.splice(source, 1);
    movable.splice(target, 0, item);
    pending.current = { button, id: item.id, to };
    let slot = 0;
    onReorder(items.map((entry) => (entry.fixed ? entry : movable[slot++])));
  }

  return { status, move };
}

type Move = ReturnType<typeof useReorder>['move'] | undefined;
type ListSource = { index: number; items: ReorderableListProps['items'] };

function dropIndex(
  list: HTMLElement,
  { index: from }: ListSource,
  { clientY: y }: { clientY: number },
) {
  let to = from;
  for (const [index, row] of Array.from(list.children).entries()) {
    if (row.hasAttribute('data-fixed')) continue;
    const bounds = row.getBoundingClientRect();
    const middle = bounds.top + bounds.height / 2;
    if (index < from && y <= Math.ceil(middle)) return index;
    if (y < Math.floor(middle)) break;
    if (index > from) to = index;
  }
  return to;
}

function useReorderDrag(items: ReorderableListProps['items'], move: Move) {
  function valid(source: ListSource) {
    return (
      source.items === items ||
      (source.items.length === items.length &&
        items.every((item, index) => {
          const previous = source.items[index];
          return previous.id === item.id && previous.fixed === item.fixed;
        }))
    );
  }
  const drag = useListDrag(
    'ol',
    valid,
    dropIndex,
    move &&
      (({ index }, to) => {
        if (index !== to) move(index, to);
      }),
  );
  const from = drag.from?.index;
  const { target } = drag;
  const drop =
    from !== undefined && target !== undefined && from !== target
      ? target < from
        ? 'before'
        : 'after'
      : undefined;
  return { ...drag, drop };
}

function MoveButton({
  direction,
  label,
  unavailable,
  onMove,
}: {
  direction: Direction | Boundary;
  label: string;
  unavailable: boolean;
  onMove: (button: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={unavailable}
      aria-keyshortcuts={shortcuts[direction]}
      onClick={(event) => onMove(event.currentTarget)}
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
        <path d={arrows[direction]} />
      </svg>
    </button>
  );
}

type Targets = Record<Direction | Boundary, number | undefined>;

function moveTargets(items: ReorderableListProps['items']) {
  const slots = items.flatMap((item, index) => (item.fixed ? [] : [index]));
  return new Map<number, Targets>(
    slots.map((index, slot) => [
      index,
      { top: slots[0], up: slots[slot - 1], down: slots[slot + 1], bottom: slots.at(-1) },
    ]),
  );
}

function MoveButtons({
  item,
  targets,
  index,
  move,
  showBoundaryButtons,
  boundaryLabel,
  moveLabel,
}: Pick<ReorderableListProps, 'showBoundaryButtons'> &
  Required<Pick<ReorderableListProps, 'boundaryLabel' | 'moveLabel'>> & {
    index: number;
    item: ReorderableListItem;
    targets: Targets;
    move: Move;
  }) {
  const directions = showBoundaryButtons
    ? (['top', 'up', 'down', 'bottom'] as const)
    : (['up', 'down'] as const);

  return directions.map((direction) => {
    const to = targets[direction] ?? index;
    const label =
      direction === 'top' || direction === 'bottom'
        ? boundaryLabel(item, direction)
        : moveLabel(item, direction);
    return (
      <MoveButton
        key={direction}
        direction={direction}
        label={label}
        unavailable={!move || to === index}
        onMove={(button) => to !== index && move?.(index, to, button)}
      />
    );
  });
}

function moveWithKeys(event: KeyboardEvent<HTMLElement>, move: (to: Direction) => void) {
  if (event.defaultPrevented || !event.altKey) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  if (!(event.target instanceof Element)) return;
  if (event.target.closest('input, textarea, select, [popover]')) return;
  event.preventDefault();
  move(event.key === 'ArrowUp' ? 'up' : 'down');
}

export const ReorderableList = forwardRef<HTMLOListElement, ReorderableListProps>(
  function ReorderableList(
    {
      items,
      onReorder,
      renderLabel,
      fixedLabel,
      variant = 'framed',
      showMoveButtons = true,
      showBoundaryButtons,
      boundaryLabel,
      moveLabel,
      moveMessage,
      className,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('ReorderableList', reorderableListTexts, {
      fixedLabel,
      boundaryLabel,
      moveLabel,
      moveMessage,
    });
    const { status, move: reorder } = useReorder(items, onReorder, texts.moveMessage);
    const disabled = props['aria-disabled'];
    const move = disabled === true || disabled === 'true' ? undefined : reorder;
    const drag = useReorderDrag(items, move);
    if (!items.length) return null;
    const targets = moveTargets(items);

    return (
      <>
        <ol
          {...props}
          className={classes('s2g-reorderable-list', className)}
          data-variant={variant}
          role="list"
          ref={ref}
        >
          {items.map((item, index) => {
            const destinations = targets.get(index);
            const step = (direction: Direction, control: HTMLElement) => {
              const to = destinations?.[direction];
              if (to !== undefined) move?.(index, to, control);
            };
            return (
              <li
                key={item.id}
                data-fixed={item.fixed || undefined}
                data-dragging={drag.from?.index === index || undefined}
                data-drop={drag.target === index ? drag.drop : undefined}
                onKeyDown={(event) =>
                  moveWithKeys(event, (direction) => step(direction, event.target as HTMLElement))
                }
              >
                <span>{index + 1}</span>
                <span>{renderLabel?.(item, index) ?? item.label}</span>
                {destinations ? (
                  <div>
                    {targets.size > 1 && (
                      <DragGrip
                        className="s2g-reorderable-list-grip"
                        from={{ index, items }}
                        drag={drag}
                      />
                    )}
                    {showMoveButtons && (
                      <MoveButtons
                        targets={destinations}
                        {...{ item, index, move, showBoundaryButtons }}
                        boundaryLabel={texts.boundaryLabel}
                        moveLabel={texts.moveLabel}
                      />
                    )}
                  </div>
                ) : (
                  <span>{texts.fixedLabel}</span>
                )}
              </li>
            );
          })}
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
