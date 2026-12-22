import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { classes, type ControlProps } from './control.js';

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

type Move = ReturnType<typeof useReorder>['move'] | undefined;
type Point = { clientX: number; clientY: number };
type ScrollTarget = { element: Element; distance: number };

function scrollAreas(list: HTMLOListElement) {
  const areas = [];
  const root = document.scrollingElement ?? document.documentElement;
  for (let node: HTMLElement | null = list; node && node !== root; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY !== 'visible') {
      areas.push({
        element: node,
        scrollable: overflowY === 'auto' || overflowY === 'scroll',
        viewport: false,
      });
    }
  }
  return [...areas, { element: root, scrollable: true, viewport: true }];
}

type DragSource = {
  pointerId: number;
  grip: SVGSVGElement;
  from: number;
  items: ReorderableListProps['items'];
  list: HTMLOListElement;
  areas: ReturnType<typeof scrollAreas>;
};

function dragArea({ list, areas }: DragSource, { clientX: x, clientY: y }: Point) {
  let { top, bottom, left, right } = list.getBoundingClientRect();
  let up: ScrollTarget | undefined;
  let down: ScrollTarget | undefined;

  for (const { element, scrollable, viewport } of areas) {
    const rect = element.getBoundingClientRect();
    const start = viewport ? 0 : rect.top + element.clientTop;
    const end = start + element.clientHeight;
    const inset = viewport ? 0 : rect.left + element.clientLeft;
    if (scrollable) {
      const above = element.scrollTop;
      const below = element.scrollHeight - element.clientHeight - above;
      const before = element === list ? above : Math.min(above, start - top);
      const after = element === list ? below : Math.min(below, bottom - end);
      if (before >= 1) up ??= { element, distance: before };
      if (after >= 1) down ??= { element, distance: after };
    }
    top = Math.max(top, start);
    bottom = Math.min(bottom, end);
    left = Math.max(left, inset);
    right = Math.min(right, inset + element.clientWidth);
  }

  if (top >= bottom || x < left || x > right || y < top || y > bottom) return;
  const edge = Math.min(48, (bottom - top) / 4);
  const speed = Math.max(0, edge - Math.min(y - top, bottom - y)) / edge;
  return y - top < bottom - y ? { target: up, speed: -speed } : { target: down, speed };
}

function dropIndex({ list, from }: DragSource, y: number) {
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

function trackDrag(source: DragSource, setTarget: (index: number) => void) {
  let frame: number | undefined;
  let point: Point;
  let previous: number;

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
  }

  function tick(now: number) {
    frame = undefined;
    const area = dragArea(source, point);
    if (!area?.target || !area.speed) return;
    const { element, distance } = area.target;
    const { speed } = area;
    const step = Math.max(1, Math.abs(speed) * Math.min(now - previous, 32) * 0.8);
    const top = Math.sign(speed) * Math.min(distance, step);
    previous = now;
    element.scrollBy({ top, behavior: 'instant' });
    setTarget(dropIndex(source, point.clientY));
    frame = requestAnimationFrame(tick);
  }

  function track({ clientX, clientY }: Point) {
    point = { clientX, clientY };
    const area = dragArea(source, point);
    setTarget(area ? dropIndex(source, clientY) : source.from);
    if (!area?.target || !area.speed) return stop();
    if (frame === undefined) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  return { ...source, track, stop };
}

type Drag = ReturnType<typeof trackDrag>;

function useDragCancellation(drag: Drag | null, valid: boolean, setDrag: (drag: null) => void) {
  useFocusEffect(() => {
    if (!drag) return;
    if (!valid) return setDrag(null);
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
      drag.stop();
      if (drag.grip.hasPointerCapture(drag.pointerId)) {
        drag.grip.releasePointerCapture(drag.pointerId);
      }
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('blur', cancel);
    };
  }, [drag, valid, setDrag]);
}

function useListDrag(items: ReorderableListProps['items'], move: Move) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const [target, setTarget] = useState(0);

  const unchanged =
    drag?.items === items ||
    (drag?.items.length === items.length &&
      items.every((item, index) => {
        const previous = drag.items[index];
        return previous.id === item.id && previous.fixed === item.fixed;
      }));
  useDragCancellation(drag, !!move && unchanged, setDrag);

  function start(event: PointerEvent<SVGSVGElement>, from: number) {
    if (!move || drag || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    const { currentTarget: grip, pointerId } = event;
    grip.setPointerCapture(pointerId);
    const list = grip.closest('ol')!;
    const source = { grip, pointerId, from, items, list, areas: scrollAreas(list) };
    setDrag(trackDrag(source, setTarget));
    setTarget(from);
  }

  function update(event: PointerEvent<SVGSVGElement>) {
    if (!move || drag?.pointerId !== event.pointerId || !unchanged) return;
    if (event.type === 'pointermove') return drag.track(event);
    drag.stop();
    const to = dragArea(drag, event) ? dropIndex(drag, event.clientY) : drag.from;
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
  onMove: (action: Direction | Boundary, button: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={unavailable}
      aria-keyshortcuts={shortcuts[direction]}
      onClick={(event) => onMove(direction, event.currentTarget)}
      onKeyDown={(event) => {
        if (event.defaultPrevented || !event.altKey) return;
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        onMove(event.key === 'ArrowUp' ? 'up' : 'down', event.currentTarget);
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
  move: Move;
}) {
  const directions = showBoundaryButtons
    ? (['top', 'up', 'down', 'bottom'] as const)
    : (['up', 'down'] as const);

  function onMove(action: Direction | Boundary, button: HTMLButtonElement) {
    const to = targets[action];
    if (to !== undefined && to !== index) move?.(index, to, button);
  }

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
        unavailable={!move || to === index}
        onMove={onMove}
      />
    );
  });
}

export const ReorderableList = forwardRef<HTMLOListElement, ReorderableListProps>(
  function ReorderableList(
    {
      items,
      onReorder,
      renderLabel,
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
    const { status, move: reorder } = useReorder(items, onReorder, moveMessage);
    const disabled = props['aria-disabled'];
    const move = disabled === true || disabled === 'true' ? undefined : reorder;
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
                <span>{renderLabel?.(item, index) ?? item.label}</span>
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
