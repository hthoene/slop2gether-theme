import { forwardRef, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { classes, type ControlProps } from './control.js';

export type ReorderableListItem = {
  id: string;
  label: string;
  fixed?: boolean;
};

type Direction = 'up' | 'down';
type Boundary = 'top' | 'bottom';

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
  fixedLabel?: string;
  showBoundaryButtons?: boolean;
  boundaryLabel?: (item: ReorderableListItem, boundary: Boundary) => string;
  moveLabel?: (item: ReorderableListItem, direction: Direction) => string;
  moveMessage?: (item: ReorderableListItem, position: number, total: number) => string;
};

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useReorder(
  items: ReorderableListProps['items'],
  onReorder: ReorderableListProps['onReorder'],
  message: ReorderableListProps['moveMessage'],
) {
  const status = useRef<HTMLSpanElement>(null);
  const pending = useRef<{ button?: HTMLButtonElement; id: string; to: number } | null>(null);

  useFocusEffect(() => {
    const move = pending.current;
    pending.current = null;
    if (!move || !status.current || items[move.to]?.id !== move.id) return;
    const item = items[move.to];
    const position = move.to + 1;
    move.button?.focus({ preventScroll: true });
    move.button?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    status.current.textContent =
      message?.(item, position, items.length) ??
      `${item.label} moved to position ${position} of ${items.length}.`;
  }, [items, message]);

  function move(from: number, to: number, button?: HTMLButtonElement) {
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

type Drag = {
  pointerId: number;
  from: number;
  items: ReorderableListProps['items'];
};

function dropIndex(event: PointerEvent<SVGSVGElement>, from: number) {
  const list = event.currentTarget.closest('ol')!;
  const { left, right, top, bottom } = list.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  if (x < left || x > right || y < top || y > bottom) return from;

  let to = from;
  for (const [index, row] of Array.from(list.children).entries()) {
    if (row.hasAttribute('data-fixed')) continue;
    const bounds = row.getBoundingClientRect();
    const middle = bounds.top + bounds.height / 2;
    if (index < from && y <= Math.ceil(middle)) return index;
    if (index > from && y >= Math.floor(middle)) to = index;
  }
  return to;
}

function useDragCancellation(drag: Drag | null, unchanged: boolean, setDrag: (drag: null) => void) {
  useEffect(() => {
    if (!drag) return;
    if (!unchanged) return setDrag(null);
    const cancel = () => setDrag(null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      cancel();
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('blur', cancel);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('blur', cancel);
    };
  }, [drag, unchanged, setDrag]);
}

function useListDrag(
  items: ReorderableListProps['items'],
  move: (from: number, to: number) => void,
) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const [target, setTarget] = useState(0);

  const unchanged =
    drag?.items === items ||
    (drag?.items.length === items.length &&
      items.every((item, index) => {
        const previous = drag.items[index];
        return previous.id === item.id && previous.fixed === item.fixed;
      }));
  useDragCancellation(drag, unchanged, setDrag);

  function start(event: PointerEvent<SVGSVGElement>, from: number) {
    if (drag || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ pointerId: event.pointerId, from, items });
    setTarget(from);
  }

  function update(event: PointerEvent<SVGSVGElement>) {
    if (drag?.pointerId !== event.pointerId || !unchanged) return;
    const to = dropIndex(event, drag.from);
    if (event.type === 'pointermove') return setTarget(to);
    setDrag(null);
    if (to !== drag.from) move(drag.from, to);
  }

  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (drag?.pointerId === event.pointerId) setDrag(null);
  }

  const drop = drag && drag.from !== target ? (target < drag.from ? 'before' : 'after') : undefined;
  return { from: drag?.from, target, drop, start, update, cancel };
}

function Grip({ index, drag }: { index: number; drag: ReturnType<typeof useListDrag> }) {
  return (
    <svg
      className="s2g-reorderable-list-grip"
      aria-hidden="true"
      viewBox="0 0 16 16"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      onPointerDown={(event) => drag.start(event, index)}
      onPointerMove={drag.update}
      onPointerUp={drag.update}
      onPointerCancel={drag.cancel}
      onLostPointerCapture={drag.cancel}
    >
      <path d="M5 3h0 M11 3h0 M5 8h0 M11 8h0 M5 13h0 M11 13h0" />
    </svg>
  );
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
}: Pick<ReorderableListProps, 'showBoundaryButtons' | 'boundaryLabel' | 'moveLabel'> & {
  index: number;
  item: ReorderableListItem;
  targets: Targets;
  move: ReturnType<typeof useReorder>['move'];
}) {
  const directions = showBoundaryButtons
    ? (['top', 'up', 'down', 'bottom'] as const)
    : (['up', 'down'] as const);
  return directions.map((direction) => {
    const to = targets[direction] ?? index;
    const label =
      direction === 'top' || direction === 'bottom'
        ? (boundaryLabel?.(item, direction) ?? `Move ${item.label} to the ${direction}`)
        : (moveLabel?.(item, direction) ?? `Move ${item.label} ${direction}`);
    return (
      <MoveButton
        key={direction}
        direction={direction}
        label={label}
        unavailable={to === index}
        onMove={(button) => move(index, to, button)}
      />
    );
  });
}

export const ReorderableList = forwardRef<HTMLOListElement, ReorderableListProps>(
  function ReorderableList(
    {
      items,
      onReorder,
      fixedLabel = 'Fixed position',
      showBoundaryButtons,
      boundaryLabel,
      moveLabel,
      moveMessage,
      className,
      ...props
    },
    ref,
  ) {
    const { status, move } = useReorder(items, onReorder, moveMessage);
    const drag = useListDrag(items, move);
    if (!items.length) return null;
    const targets = moveTargets(items);

    return (
      <>
        <ol {...props} className={classes('s2g-reorderable-list', className)} role="list" ref={ref}>
          {items.map((item, index) => {
            const destinations = targets.get(index);
            return (
              <li
                key={item.id}
                data-fixed={item.fixed || undefined}
                data-dragging={drag.from === index || undefined}
                data-drop={drag.target === index ? drag.drop : undefined}
              >
                <span>{index + 1}</span>
                <span>{item.label}</span>
                {destinations ? (
                  <div>
                    {targets.size > 1 && <Grip index={index} drag={drag} />}
                    <MoveButtons
                      targets={destinations}
                      {...{ item, index, move, showBoundaryButtons, boundaryLabel, moveLabel }}
                    />
                  </div>
                ) : (
                  <span>{fixedLabel}</span>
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
