import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';
import { Button } from './button.js';
import { useCanvasGuides, type CanvasGuides } from './canvas-guides.js';
import { classes, type ControlProps } from './control.js';
import { StatusBar } from './status-bar.js';

export type { CanvasGuide, CanvasGuides } from './canvas-guides.js';

type Size = { width: number; height: number };
type Point = { x: number; y: number };
type View = Point & { scale: number };
const center = { x: 0, y: 0 };
const maxScale = 8;
const minimumZoom = 0.125;

export type ZoomableCanvasProps = ControlProps<'div'> &
  Size & {
    label: string;
    guides?: CanvasGuides;
    labels?: {
      instructions?: string;
      controls?: string;
      fit?: string;
      actualSize?: string;
      zoom?: string;
      zoomIn?: string;
      zoomOut?: string;
    };
  };

function clamp(value: number, limit: number) {
  return Math.max(-limit, Math.min(limit, value));
}

function transform(view: View, scale: number, size: Size, from = center, to = from) {
  // Keep the artwork point under the pointer or pinch midpoint as it moves.
  const ratio = scale / view.scale;
  return {
    x: clamp(to.x + (view.x - from.x) * ratio, (size.width * scale) / 2),
    y: clamp(to.y + (view.y - from.y) * ratio, (size.height * scale) / 2),
    scale,
  };
}

function useCanvas({ width, height }: Size) {
  const viewport = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [fitScale, setFitScale] = useState(1);
  const [custom, setCustom] = useState<View | null>(null);
  const minScale = Math.min(minimumZoom, fitScale);

  useLayoutEffect(() => {
    const node = viewport.current!;
    function measure() {
      if (!node.clientWidth || !node.clientHeight) return;
      setBounds({ width: node.clientWidth, height: node.clientHeight });
      const scale = Math.min(node.clientWidth / width, node.clientHeight / height);
      const fit = Math.min(maxScale, scale * 0.92);
      setFitScale(fit);
      setCustom((current) => {
        if (!current) return null;
        const scale = Math.max(current.scale, Math.min(minimumZoom, fit));
        return transform(current, scale, { width, height });
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [width, height]);

  const move = useCallback(
    (factor: number, from = center, to = from) => {
      setCustom((current) => {
        const view = current ?? { ...center, scale: fitScale };
        const scale = Math.max(minScale, Math.min(maxScale, view.scale * factor));
        return transform(view, scale, { width, height }, from, to);
      });
    },
    [width, height, fitScale, minScale],
  );

  const view = custom ?? { ...center, scale: fitScale };
  const fit = () => setCustom(null);
  const actual = () => move(1 / view.scale);
  return { viewport, view, bounds, minScale, move, fit, actual };
}

type CanvasView = ReturnType<typeof useCanvas>;

function point(node: HTMLElement, event: Point) {
  const rect = node.getBoundingClientRect();
  return { x: event.x - rect.left - rect.width / 2, y: event.y - rect.top - rect.height / 2 };
}

function gesture([first, second]: Point[]) {
  if (!second) return { middle: first, span: 1 };
  return {
    middle: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    span: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
  };
}

function usePointers(move: CanvasView['move']) {
  const pointers = useRef(new Map<number, Point>());
  const tap = useRef<Point | null>(null);

  function cancel(event: PointerEvent) {
    pointers.current.delete(event.pointerId);
    tap.current = null;
  }

  return {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (event.button !== 0 || pointers.current.size >= 2) return;
      const node = event.currentTarget;
      node.focus({ preventScroll: true });
      node.setPointerCapture(event.pointerId);
      const start = point(node, event.nativeEvent);
      tap.current = pointers.current.size ? null : start;
      pointers.current.set(event.pointerId, start);
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const active = pointers.current;
      if (!active.has(event.pointerId)) return;
      const next = point(event.currentTarget, event.nativeEvent);
      const start = tap.current;
      if (start && Math.hypot(next.x - start.x, next.y - start.y) < 4) return;
      tap.current = null;
      const before = gesture([...active.values()]);
      active.set(event.pointerId, next);
      const after = gesture([...active.values()]);
      move(after.span / before.span, before.middle, after.middle);
    },
    onPointerUp(event: PointerEvent) {
      if (tap.current && pointers.current.has(event.pointerId)) move(1, tap.current, center);
      cancel(event);
    },
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
  };
}

function overflow(start: number, end: number, min: number, max: number) {
  const gap = 12;
  if (end - start > max - min) return 0;
  if (start < min) return min - start + gap;
  return end > max ? max - end - gap : 0;
}

function useNavigation({ viewport, move, fit, actual }: CanvasView) {
  const pointers = usePointers(move);

  useEffect(() => {
    const node = viewport.current!;
    function wheel(event: WheelEvent) {
      if (!(event.ctrlKey || event.metaKey) || !event.deltaY) return;
      event.preventDefault();
      const delta = event.deltaMode ? Math.sign(event.deltaY) * 100 : event.deltaY;
      move(2 ** (-clamp(delta, 300) / 300), point(node, event));
    }
    node.addEventListener('wheel', wheel, { passive: false });
    return () => node.removeEventListener('wheel', wheel);
  }, [viewport, move]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = event.shiftKey ? 120 : 32;
    const commands: Record<string, () => void> = {
      ArrowLeft: () => move(1, center, { x: step, y: 0 }),
      ArrowRight: () => move(1, center, { x: -step, y: 0 }),
      ArrowUp: () => move(1, center, { x: 0, y: step }),
      ArrowDown: () => move(1, center, { x: 0, y: -step }),
      '+': () => move(1.25),
      '=': () => move(1.25),
      '-': () => move(0.8),
      '0': fit,
      '1': actual,
    };
    if (!Object.hasOwn(commands, event.key)) return;
    event.preventDefault();
    commands[event.key]();
  }

  // The clipped viewport cannot scroll, so pan controls inside the artwork into view.
  function reveal(event: SyntheticEvent<HTMLDivElement>) {
    const { target, currentTarget } = event;
    if (!(target instanceof HTMLElement) || target === currentTarget) return;
    if (!target.matches(':focus-visible')) return;
    const frame = currentTarget.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const x = overflow(rect.left, rect.right, frame.left, frame.right);
    const y = overflow(rect.top, rect.bottom, frame.top, frame.bottom);
    if (x || y) move(1, center, { x, y });
  }

  return { ...pointers, onKeyDown, onFocus: reveal, onKeyUp: reveal };
}

function canvasControls(
  { view, move, minScale, fit, actual }: CanvasView,
  labels: ZoomableCanvasProps['labels'],
) {
  const percent = Math.round(view.scale * 100);
  return {
    'aria-label': labels?.controls ?? 'Canvas controls',
    selection: (
      <>
        <Button onClick={fit}>{labels?.fit ?? 'Fit'}</Button>
        <Button onClick={actual} title={labels?.actualSize ?? 'Actual size'}>
          100%
        </Button>
      </>
    ),
    zoom: {
      label: labels?.zoom,
      value: percent ? `${percent}%` : '<1%',
      controls: {
        zoomOutLabel: labels?.zoomOut,
        zoomInLabel: labels?.zoomIn,
        onZoomOut: view.scale > minScale ? () => move(0.8) : undefined,
        onZoomIn: view.scale < maxScale ? () => move(1.25) : undefined,
      },
    },
  };
}

const instructions =
  'Drag or use arrow keys to pan. Tap to center. Pinch or press plus or minus to zoom. Press 0 to fit or 1 for 100%.';

export const ZoomableCanvas = forwardRef<HTMLDivElement, ZoomableCanvasProps>(
  function ZoomableCanvas(
    { width, height, label, labels, guides, className, children, ...props },
    ref,
  ) {
    const canvas = useCanvas({ width, height });
    const navigation = useNavigation(canvas);
    const { x, y, scale } = canvas.view;
    const overlay = useCanvasGuides(guides, canvas, { width, height });

    return (
      <div {...props} className={classes('s2g-zoomable-canvas', className)} ref={ref}>
        {overlay?.rulers}
        <div
          ref={canvas.viewport}
          className="s2g-zoomable-canvas-viewport"
          role="group"
          aria-label={label}
          aria-description={labels?.instructions ?? instructions}
          tabIndex={0}
          {...navigation}
        >
          <div
            className="s2g-zoomable-canvas-artwork"
            style={
              {
                width,
                height,
                '--s2g-zoomable-canvas-scale': scale,
                transform: `translate(${x}px, ${y}px) scale(${scale})`,
              } as CSSProperties
            }
          >
            {children}
          </div>
          {overlay?.lines}
        </div>
        {overlay?.fields}
        <StatusBar documentStatus={label} {...canvasControls(canvas, labels)} />
      </div>
    );
  },
);
