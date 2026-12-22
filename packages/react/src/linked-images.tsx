'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Button } from './button.js';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import {
  fitImage,
  fittedView,
  imageCenter,
  moveView,
  pointIn,
  useStagePointers,
  type LinkedImagesView,
  type Pane,
  type Point,
} from './linked-view.js';
import { StatusBar } from './status-bar.js';
import { useNumbers, useTexts } from './language.js';

export { fittedView, type LinkedImagesView };

export type LinkedImage = {
  id: string;
  label: string;
  /** Pixel dimensions, used for the fitted size and the zoom percentage. */
  width: number;
  height: number;
  image: ReactNode;
  caption?: ReactNode;
};

export const linkedImagesTexts = {
  instructions:
    'Click or press Enter to zoom in or fit. Drag or use arrow keys to pan. ' +
    'Pinch or press plus or minus to zoom. Press 0 to fit or 1 for 100%.',
  link: 'Move together',
  fit: 'Fit',
  actualSize: 'Actual size',
  zoom: 'Zoom',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
};

export type LinkedImagesProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  'aria-label': string;
  items: readonly LinkedImage[];
  currentId?: string;
  onCurrentChange?: (id: string) => void;
  view?: LinkedImagesView;
  onViewChange?: (view: LinkedImagesView) => void;
  tools?: ReactNode;
  labels?: Partial<typeof linkedImagesTexts>;
};

const origin = { x: 0, y: 0 };
const maxScale = 8;

/** Choose the column count that shows every image as large as possible. */
function columnsFor(items: readonly LinkedImage[], width: number, height: number, extra: number) {
  let best = { columns: 1, size: 0 };
  for (let columns = 1; columns <= items.length; columns += 1) {
    const rows = Math.ceil(items.length / columns);
    const stage = { width: width / columns, height: Math.max(1, height / rows - extra) };
    const size = Math.min(...items.map((item) => fitImage(item, stage).width));
    if (size > best.size + 0.5) best = { columns, size };
  }
  return best.columns;
}

function useLayout(items: readonly LinkedImage[]) {
  const grid = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [columns, setColumns] = useState(1);
  const shape = items.map(({ width, height }) => width + '/' + height).join();

  useLayoutEffect(() => {
    const node = grid.current!;
    // Captions can wrap differently per column count. Decide on size changes only to avoid a loop.
    function arrange() {
      const first = node.querySelector<HTMLElement>('[data-stage]');
      if (!first || !node.clientWidth) return;
      const caption = first.parentElement!.offsetHeight - first.clientHeight;
      setColumns(columnsFor(items, node.clientWidth, node.clientHeight, caption));
    }
    arrange();
    const observer = new ResizeObserver(arrange);
    observer.observe(node);
    return () => observer.disconnect();
  }, [shape]);

  useLayoutEffect(() => {
    const first = grid.current!.querySelector<HTMLElement>('[data-stage]');
    if (!first) return;
    function measure() {
      const { clientWidth: width, clientHeight: height } = first!;
      if (!width || !height) return;
      setStage((old) => (old.width === width && old.height === height ? old : { width, height }));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(first);
    return () => observer.disconnect();
  }, [shape]);

  return { grid, stage, columns };
}

type StageProps = {
  item: LinkedImage;
  pane: Pane;
  view: LinkedImagesView;
  linked: boolean;
  instructions: string;
  change: (view: LinkedImagesView) => void;
};

function limits(item: LinkedImage, pane: Pane) {
  const actual = item.width / Math.max(1, pane.fit.width);
  return { actual, min: Math.min(1, actual), max: Math.max(maxScale * actual, 2) };
}

function Stage({ item, pane, view, linked, instructions, change }: StageProps) {
  const node = useRef<HTMLDivElement>(null);
  const { actual, min, max } = limits(item, pane);
  const latest = useRef(move);
  const { x, y } = imageCenter(view, item.id, pane.fit, pane.stage);
  const width = pane.fit.width * view.zoom;
  const height = pane.fit.height * view.zoom;

  function move(factor: number, from: Point = origin, to = from) {
    const zoom = Math.max(min, Math.min(max, view.zoom * factor));
    change(moveView(view, pane, { zoom, from, to, linked }));
  }

  function toggle(point: Point) {
    if (view.zoom > 1.001) change({ ...view, zoom: 1 });
    else change(moveView(view, pane, { zoom: Math.max(actual, 2), from: point, to: origin }));
  }

  useEffect(() => {
    latest.current = move;
  });

  useEffect(() => {
    const target = node.current!;
    function wheel(event: WheelEvent) {
      if (!(event.ctrlKey || event.metaKey) || !event.deltaY) return;
      event.preventDefault();
      const delta = event.deltaMode ? Math.sign(event.deltaY) * 100 : event.deltaY;
      latest.current(2 ** (-Math.max(-300, Math.min(300, delta)) / 300), pointIn(target, event));
    }
    target.addEventListener('wheel', wheel, { passive: false });
    return () => target.removeEventListener('wheel', wheel);
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.shiftKey ? 120 : 32;
    const commands: Record<string, () => void> = {
      ArrowLeft: () => move(1, origin, { x: step, y: 0 }),
      ArrowRight: () => move(1, origin, { x: -step, y: 0 }),
      ArrowUp: () => move(1, origin, { x: 0, y: step }),
      ArrowDown: () => move(1, origin, { x: 0, y: -step }),
      '+': () => move(1.25),
      '=': () => move(1.25),
      '-': () => move(0.8),
      '0': () => change(fittedView),
      '1': () => move(actual / view.zoom),
      Enter: () => toggle(origin),
      ' ': () => toggle(origin),
    };
    if (!Object.hasOwn(commands, event.key)) return;
    event.preventDefault();
    commands[event.key]();
  }

  return (
    <div
      ref={node}
      data-stage={item.id}
      data-zoomed={view.zoom > 1.001 || undefined}
      role="group"
      tabIndex={0}
      aria-label={item.label}
      aria-description={instructions}
      onKeyDown={onKeyDown}
      {...useStagePointers(move, toggle)}
    >
      <div
        style={{
          width,
          height,
          transform: `translate(${pane.stage.width / 2 - x * width}px, ${
            pane.stage.height / 2 - y * height
          }px)`,
        }}
      >
        {item.image}
      </div>
    </div>
  );
}

export const LinkedImages = forwardRef<HTMLDivElement, LinkedImagesProps>(function LinkedImages(
  { items, currentId, onCurrentChange, view, onViewChange, tools, labels, className, ...props },
  ref,
) {
  const copy = useTexts('LinkedImages', linkedImagesTexts, labels);
  const { percent } = useNumbers();
  const root = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  const [localView, setLocalView] = useState(view ?? fittedView);
  const [linked, setLinked] = useState(true);
  const { grid, stage, columns } = useLayout(items);
  useImperativeHandle(ref, () => root.current!);
  const value = view ?? localView;
  const current = items.find((item) => item.id === currentId) ?? items[0];

  function change(next: LinkedImagesView) {
    if (!view) setLocalView(next);
    onViewChange?.(next);
  }

  // Keep the keyboard on the current image when it changes or replaces the focused one.
  const shown = current?.id;
  useLayoutEffect(() => {
    if (!focused.current) return;
    const stages = grid.current!.querySelectorAll<HTMLElement>('[data-stage]');
    for (const stage of stages) {
      if (stage.dataset.stage === shown) stage.focus({ preventScroll: true });
    }
  }, [shown, grid]);

  const paneOf = (item: LinkedImage) => ({ id: item.id, fit: fitImage(item, stage), stage });
  const pane = current && paneOf(current);
  const range = current && limits(current, pane);
  const setZoom = (zoom: number) => change(moveView(value, pane, { zoom }));

  return (
    <div
      {...props}
      ref={root}
      role="group"
      className={classes('s2g-linked-images', className)}
      data-count={items.length}
    >
      <div
        ref={grid}
        className="s2g-linked-images-grid"
        onFocus={(event) => (focused.current = 'stage' in (event.target as HTMLElement).dataset)}
        onBlur={() => (focused.current = false)}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {items.map((item) => (
          <figure
            key={item.id}
            data-current={(items.length > 1 && item === current) || undefined}
            onPointerDownCapture={() => item !== current && onCurrentChange?.(item.id)}
            onFocus={() => item !== current && onCurrentChange?.(item.id)}
          >
            <Stage
              item={item}
              pane={paneOf(item)}
              view={value}
              linked={linked}
              instructions={copy.instructions}
              change={change}
            />
            {item.caption != null && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {current && (
        <div className="s2g-linked-images-controls">
          {tools}
          <StatusBar
            aria-label={copy.zoom}
            documentStatus={null}
            selection={
              <>
                {items.length > 1 && (
                  <label>
                    <Checkbox checked={linked} onChange={() => setLinked(!linked)} />
                    {copy.link}
                  </label>
                )}
                <Button onClick={() => change(fittedView)}>{copy.fit}</Button>
                <Button title={copy.actualSize} onClick={() => setZoom(range.actual)}>
                  {percent(100)}
                </Button>
              </>
            }
            zoom={{
              label: copy.zoom,
              value: percent(Math.round((value.zoom / range.actual) * 100)),
              controls: {
                zoomInLabel: copy.zoomIn,
                zoomOutLabel: copy.zoomOut,
                onZoomIn:
                  value.zoom < range.max
                    ? () => setZoom(Math.min(range.max, value.zoom * 1.25))
                    : undefined,
                onZoomOut:
                  value.zoom > range.min
                    ? () => setZoom(Math.max(range.min, value.zoom * 0.8))
                    : undefined,
              },
            }}
          />
        </div>
      )}
    </div>
  );
});
