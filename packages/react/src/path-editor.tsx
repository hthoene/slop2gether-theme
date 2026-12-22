'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { classes, type ControlProps } from './control.js';
import { useNumbers, useTexts } from './language.js';
import { formatPath, type PathPosition, type VectorPath } from './path-data.js';
import { constrain, pathPoints } from './path-geometry.js';
import {
  closesPath,
  editGesture,
  findTarget,
  openContour,
  penGesture,
  stepBack,
  visibleHandles,
  type PathChange,
  type PathGesture,
  type PathResult,
  type PathScene,
  type PathSnap,
  type PathTarget,
} from './path-gestures.js';
import { editWithKey, type PathNudge } from './path-keys.js';

export { formatPath, parsePath } from './path-data.js';
export type { PathContour, PathPoint, PathPosition, VectorPath } from './path-data.js';
export type { PathChange, PathSnap } from './path-gestures.js';
export {
  PathPointControls,
  pathPointControlsTexts,
  type PathPointControlsProps,
} from './path-point-controls.js';

export const pathEditorTexts = {
  label: 'Path points',
  editInstructions:
    'Arrow keys move the selected points, with Shift in larger steps. Page Up and Page Down ' +
    'choose another point, with Shift add it. Press S for smooth, C for corner or Delete to remove.',
  penInstructions:
    'Click for a corner or drag for a curve. With the keyboard, move the crosshair with the arrow ' +
    'keys and press Enter. Backspace removes the last point, Escape finishes the path.',
  drawingArea: 'Drawing area',
  corner: (index: number, total: number, x: string, y: string) =>
    `Point ${index} of ${total}, corner, X ${x}, Y ${y}`,
  smooth: (index: number, total: number, x: string, y: string) =>
    `Point ${index} of ${total}, smooth, X ${x}, Y ${y}`,
  handleBefore: (index: number, x: string, y: string) =>
    `Curve handle before point ${index}, X ${x}, Y ${y}`,
  handleAfter: (index: number, x: string, y: string) =>
    `Curve handle after point ${index}, X ${x}, Y ${y}`,
  position: (x: string, y: string) => `X ${x}, Y ${y}`,
  selected: (count: number) => (count === 1 ? '1 point selected' : `${count} points selected`),
  added: (count: number, x: string, y: string) => `Point ${count} added at X ${x}, Y ${y}`,
  inserted: 'Point added to the outline',
  removed: (count: number) => (count === 1 ? '1 point left' : `${count} points left`),
  closed: 'Path closed',
  madeCorner: 'Changed to corner',
  madeSmooth: 'Changed to smooth',
};

export type PathEditorProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  path: VectorPath;
  /** Runs once for each finished action, such as a whole drag. Record one history step. */
  onChange: (path: VectorPath, change: PathChange) => void;
  /** Shows the path during a drag. Null restores the saved path. */
  onPreview?: (path: VectorPath | null) => void;
  /** Selected point numbers, counted from zero across all outlines. */
  selection: readonly number[];
  onSelectionChange: (selection: readonly number[]) => void;
  mode?: 'edit' | 'pen';
  /** Runs when the pen closes the path or the person presses Escape. */
  onFinish?: (path: VectorPath) => void;
  /** Runs for a click or tap that hits neither a point nor the outline. */
  onEmptyClick?: (position: PathPosition) => void;
  snap?: PathSnap;
  /** Distance of one arrow key press in drawing units. Shift moves ten times as far. */
  step?: number;
  labels?: Partial<typeof pathEditorTexts>;
};

const roundPosition = (value: number) => Number(value.toFixed(2)) + 0;

const free: PathSnap = (position) => position;

type Drag = {
  pointer: number;
  x: number;
  y: number;
  touch: boolean;
  moved: boolean;
  empty: boolean;
  /** Starts on the next event when a coordinate field had to save its value first. */
  run?: PathGesture;
  begin: () => PathGesture;
};

export const PathEditor = forwardRef<HTMLDivElement, PathEditorProps>(function PathEditor(
  {
    path,
    onChange,
    onPreview,
    selection: selected,
    onSelectionChange,
    mode = 'edit',
    onFinish,
    onEmptyClick,
    snap = free,
    step = 1,
    labels,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('PathEditor', pathEditorTexts, labels);
  const { number } = useNumbers();
  const write = (value: number) => number(roundPosition(value));
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const drag = useRef<Drag | null>(null);
  const nudge = useRef<PathNudge | null>(null);
  const focusNext = useRef<number | null>(null);
  const [result, setResult] = useState<PathResult | null>(null);
  const [hover, setHover] = useState<(PathPosition & { target?: PathTarget }) | null>(null);
  const [cross, setCross] = useState<PathPosition | null>(null);
  const [message, setMessage] = useState({ text: '', count: 0 });
  const announce = (text: string) => setMessage(({ count }) => ({ text, count: count + 1 }));

  const pen = mode === 'pen';
  const total = pathPoints(path).length;
  const selection = selected.filter((index) => index < total);
  const shown = { path: result?.path ?? path, selection: result?.selection ?? selection };
  const points = pathPoints(shown.path);
  const current = shown.selection.at(-1) ?? 0;

  useLayoutEffect(() => {
    if (focusNext.current === null) return;
    const point = root.current!.querySelector<HTMLElement>(`[data-index="${focusNext.current}"]`);
    point?.focus({ preventScroll: true });
    focusNext.current = null;
  });

  useEffect(() => {
    setHover(null);
    setCross(null);
  }, [mode]);

  const latest = useRef({ path, selection, snap });
  useLayoutEffect(() => {
    latest.current = { path, selection, snap };
  });

  function scene(): PathScene {
    const node = root.current!;
    const scale = node.getBoundingClientRect().width / node.offsetWidth || 1;
    return { ...latest.current, scale };
  }

  function locatePointer(event: PointerEvent): PathPosition {
    const { left, top } = root.current!.getBoundingClientRect();
    const { scale } = scene();
    return { x: (event.clientX - left) / scale, y: (event.clientY - top) / scale };
  }

  function preview(next: PathResult | null) {
    setResult(next);
    onPreview?.(next?.change ? next.path : null);
  }

  function cancel() {
    if (!drag.current && !nudge.current) return;
    drag.current = null;
    nudge.current = null;
    preview(null);
  }

  function describe({ path: next, change, selection: chosen }: PathResult) {
    const all = pathPoints(next);
    const point = all[chosen?.at(-1) ?? selection.at(-1) ?? 0];
    if (!point) return texts.removed(all.length);
    const [x, y] = [write(point.x), write(point.y)];
    if (change === 'add') return texts.added(all.length, x, y);
    if (change === 'insert') return texts.inserted;
    if (change === 'remove') return texts.removed(all.length);
    if (change === 'close') return texts.closed;
    if (change === 'corner') return texts.madeCorner;
    if (change === 'smooth') return texts.madeSmooth;
    return change ? texts.position(x, y) : texts.selected(chosen?.length ?? selection.length);
  }

  function commit(next: PathResult) {
    drag.current = null;
    nudge.current = null;
    preview(null);
    if (next.change) onChange(next.path, next.change);
    if (next.selection) onSelectionChange(next.selection);
    announce(describe(next));
    if (next.finished) onFinish?.(next.path);
    if (!pen) focusNext.current = next.selection?.at(-1) ?? null;
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (drag.current || !event.isPrimary || event.button !== 0) return;
    const from = locatePointer(event);
    const touch = event.pointerType === 'touch';
    const { shiftKey, pointerId: pointer, clientX: x, clientY: y } = event;
    const target = pen ? undefined : findTarget(scene(), from, touch);
    const begin = () =>
      pen ? penGesture(scene(), from, touch) : editGesture(scene(), target, from, shiftKey);
    event.currentTarget.setPointerCapture(pointer);
    // Leaving a field saves its value. The gesture then starts from the updated path.
    const field = document.activeElement;
    const saving = !!nudge.current || field instanceof HTMLInputElement;
    if (saving) (field as HTMLElement).blur();
    const run = saving ? undefined : begin();
    drag.current = { pointer, x, y, touch, moved: false, empty: !target && !pen, run, begin };
    setCross(null);
    if (run) preview(run(from, event, false));
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    const at = locatePointer(event);
    if (!active) {
      if (event.pointerType === 'touch') return;
      if (!pen) return setHover({ ...at, target: findTarget(scene(), at, false) });
      const last = openContour(path)?.points.at(-1);
      const { scale } = scene();
      setHover(event.shiftKey && last ? constrain(last, at) : snap(at, { scale, moving: [] }));
      return;
    }
    if (event.pointerId !== active.pointer) return;
    const reach = active.touch ? 6 : 3;
    active.moved ||= Math.hypot(event.clientX - active.x, event.clientY - active.y) >= reach;
    active.run ??= active.begin();
    if (active.moved) preview(active.run(at, event, true));
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (event.pointerId !== active?.pointer) return;
    const at = locatePointer(event);
    commit((active.run ?? active.begin())(at, event, active.moved));
    if (event.pointerType !== 'touch' && pen) setHover(at);
    if (active.empty && !active.moved) onEmptyClick?.(at);
  }

  function drawWithKey(event: KeyboardEvent) {
    const open = openContour(path)?.points.at(-1);
    const node = root.current!;
    const start = cross ?? open ?? { x: node.offsetWidth / 2, y: node.offsetHeight / 2 };
    const reach = step * (event.shiftKey ? 10 : 1);
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-reach, 0],
      ArrowRight: [reach, 0],
      ArrowUp: [0, -reach],
      ArrowDown: [0, reach],
    };
    if (Object.hasOwn(arrows, event.key)) {
      const [x, y] = arrows[event.key];
      const next = { x: start.x + x, y: start.y + y };
      setCross(next);
      announce(texts.position(write(next.x), write(next.y)));
    } else if (event.key === 'Enter') {
      setCross(start);
      if (cross) commit(penGesture({ ...scene(), snap: free }, cross, false)(cross, event, false));
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      const next = stepBack(path);
      const count = pathPoints(next).length;
      commit({ path: next, change: 'remove', selection: count ? [count - 1] : [] });
    } else if (event.key === 'Escape') {
      setHover(null);
      setCross(null);
      onFinish?.(path);
    } else {
      return false;
    }
    return true;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    props.onKeyDown?.(event);
    if (event.defaultPrevented) return;
    let handled: boolean;
    if (drag.current) {
      // Shortcuts would change the path that the drag started from.
      handled = true;
      if (event.key === 'Escape') cancel();
    } else if (event.altKey || ((event.ctrlKey || event.metaKey) && event.key !== 'a')) {
      return;
    } else if (pen) {
      handled = event.key !== 'a' && drawWithKey(event);
    } else {
      const side = (event.target as HTMLElement).dataset.side as 'in' | 'out' | undefined;
      const focused = Number((event.target as HTMLElement).dataset.index ?? current);
      const next = editWithKey(event, { path, selection, focused, side, step }, nudge.current);
      if (next && 'base' in next) {
        nudge.current = next;
        preview(next.result);
        announce(describe(next.result));
      } else if (next) {
        commit(next);
        if (next.change === 'remove' && total > 1) focusNext.current = next.selection?.[0] ?? null;
      }
      handled = !!next;
    }
    if (!handled) return;
    event.preventDefault();
    event.stopPropagation();
  }

  const settle = () => {
    if (nudge.current) commit({ ...nudge.current.result });
  };

  function renderPoint(index: number) {
    const point = points[index];
    const { x, y } = point;
    const describePoint = point.smooth ? texts.smooth : texts.corner;
    const target = hover?.target;
    return (
      <button
        key={index}
        type="button"
        data-index={index}
        data-smooth={point.smooth || undefined}
        data-hover={(target?.type === 'point' && target.index === index) || undefined}
        aria-pressed={shown.selection.includes(index)}
        aria-label={describePoint(index + 1, points.length, write(x), write(y))}
        tabIndex={!pen && index === current ? 0 : -1}
        style={{ left: x, top: y }}
        onClick={(event) => {
          if (pen) return;
          const others = selection.filter((item) => item !== index);
          const toggled = selection.includes(index) ? others : [...others, index];
          onSelectionChange(event.shiftKey ? toggled : [index]);
        }}
      />
    );
  }

  const last = pen ? openContour(shown.path)?.points.at(-1) : undefined;
  const target = cross ?? hover;
  const closing =
    pen &&
    target &&
    !drag.current &&
    root.current &&
    closesPath({ ...scene(), path }, target, false);
  const outline = formatPath(shown.path, 3);
  const stems = visibleHandles(shown.path, shown.selection)
    .map(({ point, position }) => `M${point.x} ${point.y}L${position.x} ${position.y}`)
    .join('');
  const next =
    last && target && !result
      ? formatPath([{ closed: false, points: [last, { x: target.x, y: target.y }] }], 3)
      : '';
  const mark = closing
    ? openContour(path)!.points[0]
    : (cross ?? (hover?.target?.type === 'segment' && !result ? hover.target.point : undefined));

  return (
    <div
      role="group"
      aria-label={texts.label}
      aria-description={pen ? texts.penInstructions : texts.editInstructions}
      {...props}
      ref={root}
      className={classes('s2g-path-editor', className)}
      data-mode={mode}
      data-target={hover?.target?.type}
      onKeyDown={onKeyDown}
      onKeyUp={(event) => {
        props.onKeyUp?.(event);
        if (event.key.startsWith('Arrow')) settle();
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        settle();
      }}
    >
      <div
        className="s2g-path-surface"
        role="application"
        aria-label={texts.drawingArea}
        tabIndex={pen ? 0 : -1}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onPointerLeave={() => setHover(null)}
      />
      <svg aria-hidden="true">
        <path data-halo="" d={outline + stems + next} />
        <path d={outline} />
        {next && <path data-next="" d={next} />}
        <path d={stems} />
        {result?.area && (
          <rect
            x={Math.min(result.area.from.x, result.area.to.x)}
            y={Math.min(result.area.from.y, result.area.to.y)}
            width={Math.abs(result.area.to.x - result.area.from.x)}
            height={Math.abs(result.area.to.y - result.area.from.y)}
          />
        )}
      </svg>
      {points.flatMap((_, index) => [
        renderPoint(index),
        ...visibleHandles(shown.path, shown.selection)
          .filter((handle) => handle.index === index)
          .map(({ side, position: { x, y } }) => (
            <button
              key={side}
              type="button"
              data-side={side}
              data-index-of={index}
              aria-label={(side === 'in' ? texts.handleBefore : texts.handleAfter)(
                index + 1,
                write(x),
                write(y),
              )}
              tabIndex={pen ? -1 : 0}
              style={{ left: x, top: y }}
            />
          )),
      ])}
      {mark && (
        <span
          aria-hidden="true"
          data-mark={cross && !closing ? 'cross' : 'place'}
          style={{ left: mark.x, top: mark.y }}
        />
      )}
      <div role="status">
        <span key={message.count}>{message.text}</span>
      </div>
    </div>
  );
});
