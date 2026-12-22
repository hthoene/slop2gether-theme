'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';
import { Button } from './button.js';
import { CanvasViewContext } from './canvas-view.js';
import { useCanvasGuides, type CanvasGuides } from './canvas-guides.js';
import { classes, type ControlProps } from './control.js';
import { StatusBar } from './status-bar.js';
import { useNumbers, useTexts } from './language.js';

export const zoomableCanvasTexts = {
  controls: 'Canvas controls',
  fit: 'Fit',
  actualSize: 'Actual size',
  zoom: 'Zoom',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  instructions:
    'Drag or use arrow keys to pan. Tap to center. Pinch or press plus or minus to zoom. ' +
    'Press 0 to fit or 1 for 100%.',
  /** Replaces the instructions while `artworkGestures` is set. */
  artworkInstructions:
    'Use arrow keys to pan, plus or minus to zoom, 0 to fit or 1 for 100%. ' +
    'Drag with two fingers, the middle mouse button or Space held to pan.',
};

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
    /** Leaves one-finger touches to page scrolling. Two fingers pan and zoom. */
    pageScroll?: boolean;
    /**
     * Leaves clicks and drags to tools in the artwork. Two fingers, the middle mouse button or
     * a drag with Space held pan the view.
     */
    artworkGestures?: boolean;
    /** Lays the zoom controls over a corner instead of a bar below, so the artwork gets the space. */
    floatingControls?: boolean;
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

  const show = useCallback(
    (target: Point, scale: number, at = center) => {
      const next = Math.max(minScale, Math.min(maxScale, scale));
      setCustom({
        x: at.x - (target.x - width / 2) * next,
        y: at.y - (target.y - height / 2) * next,
        scale: next,
      });
    },
    [width, height, minScale],
  );

  const view = custom ?? { ...center, scale: fitScale };
  const fit = useCallback(() => setCustom(null), []);
  const actual = () => move(1 / view.scale);
  return { viewport, view, bounds, fitScale, minScale, move, show, fit, actual };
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

type Gestures = Pick<ZoomableCanvasProps, 'pageScroll' | 'artworkGestures'>;

function usePointers(move: CanvasView['move'], { pageScroll, artworkGestures }: Gestures) {
  const pointers = useRef(new Map<number, Point>());
  const tap = useRef<(Point & { control: boolean }) | null>(null);
  const [space, setSpace] = useState(false);
  const panned = useRef(false);
  /** Set while the tool leaves even a single finger to the view, for example next to a pen. */
  const fingerPan = useRef(false);

  function cancel(event: PointerEvent) {
    pointers.current.delete(event.pointerId);
    tap.current = null;
  }

  // Tools in the artwork own the first finger. A second one hands both over to the view.
  function touch(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'touch' || pointers.current.size >= 2) return;
    pointers.current.set(event.pointerId, point(event.currentTarget, event.nativeEvent));
    fingerPan.current = !!(event.target as Element).closest('[data-fingers-move]');
    if (pointers.current.size < 2 && !fingerPan.current) return;
    for (const id of pointers.current.keys()) event.currentTarget.setPointerCapture(id);
  }

  return {
    'data-artwork-gestures': artworkGestures || undefined,
    'data-pan': space || undefined,
    onPointerDownCapture(event: PointerEvent<HTMLDivElement>) {
      if (!artworkGestures || event.pointerType === 'touch') return;
      // A hand resting beside the pen must not move the view.
      if (event.pointerType === 'pen') pointers.current.clear();
      if (event.button !== 1 && !(space && event.button === 0)) return;
      event.preventDefault();
      event.stopPropagation();
      panned.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      pointers.current.set(event.pointerId, point(event.currentTarget, event.nativeEvent));
    },
    onMouseDownCapture(event: MouseEvent) {
      // Prevents the browser's own scrolling with the middle button.
      if (artworkGestures && event.button === 1) event.preventDefault();
    },
    onKeyDownCapture(event: KeyboardEvent) {
      if (!artworkGestures || event.key !== ' ' || event.repeat) return;
      panned.current = false;
      setSpace(true);
    },
    onKeyUpCapture(event: KeyboardEvent) {
      if (!space || event.key !== ' ') return;
      setSpace(false);
      // A focused button would otherwise react to the key that held the view.
      if (panned.current) event.preventDefault();
    },
    onBlurCapture: () => setSpace(false),
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (artworkGestures) return touch(event);
      if (event.button !== 0 || pointers.current.size >= 2) return;
      const node = event.currentTarget;
      const start = point(node, event.nativeEvent);
      // Buttons in the artwork keep their clicks until the pointer starts to drag.
      const control = !!(event.target as Element).closest('button, a');
      if (!control) {
        node.focus({ preventScroll: true });
        node.setPointerCapture(event.pointerId);
      }
      tap.current = pointers.current.size ? null : { ...start, control };
      pointers.current.set(event.pointerId, start);
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const active = pointers.current;
      if (!active.has(event.pointerId)) return;
      if (!event.buttons) return cancel(event);
      const next = point(event.currentTarget, event.nativeEvent);
      const start = tap.current;
      if (start && Math.hypot(next.x - start.x, next.y - start.y) < 4) return;
      tap.current = null;
      const single = event.pointerType === 'touch' && active.size < 2;
      if (artworkGestures && single && !fingerPan.current) {
        active.set(event.pointerId, next);
        return;
      }
      event.currentTarget.setPointerCapture(event.pointerId);
      const before = gesture([...active.values()]);
      active.set(event.pointerId, next);
      if (pageScroll && single) return;
      const after = gesture([...active.values()]);
      move(after.span / before.span, before.middle, after.middle);
    },
    onPointerUp(event: PointerEvent) {
      const start = tap.current;
      if (start && !start.control && pointers.current.has(event.pointerId)) move(1, start, center);
      cancel(event);
    },
    onPointerCancel: cancel,
    onLostPointerCapture(event: PointerEvent) {
      if (event.target === event.currentTarget) cancel(event);
    },
  };
}

function overflow(start: number, end: number, min: number, max: number) {
  const gap = 12;
  if (end - start > max - min) return 0;
  if (start < min) return min - start + gap;
  return end > max ? max - end - gap : 0;
}

/** Safari reports a trackpad pinch as gesture events instead of a wheel with Ctrl. */
function connectTrackpadPinch(node: HTMLElement, move: CanvasView['move']) {
  // Touchscreens send the same events, but there the pointers already zoom.
  if (navigator.maxTouchPoints) return;
  const listeners = new AbortController();
  let last = 1;
  function pinch(event: Event) {
    const { scale, clientX: x, clientY: y } = event as globalThis.MouseEvent & { scale: number };
    event.preventDefault();
    if (event.type === 'gesturechange') move(scale / last, point(node, { x, y }));
    last = scale;
  }
  for (const type of ['gesturestart', 'gesturechange']) {
    node.addEventListener(type, pinch, { passive: false, signal: listeners.signal });
  }
  return () => listeners.abort();
}

function useNavigation({ viewport, move, fit, actual }: CanvasView, gestures: Gestures) {
  const { pageScroll } = gestures;
  const pointers = usePointers(move, gestures);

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

  useEffect(() => connectTrackpadPinch(viewport.current!, move), [viewport, move]);

  useEffect(() => {
    if (!pageScroll) return;
    const node = viewport.current!;
    // Without this, two fingers would scroll the page as well.
    function hold(event: TouchEvent) {
      if (event.touches.length > 1 && event.cancelable) event.preventDefault();
    }
    node.addEventListener('touchstart', hold, { passive: false });
    return () => node.removeEventListener('touchstart', hold);
  }, [viewport, pageScroll]);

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
  labels: typeof zoomableCanvasTexts,
  format: (percent: number) => string,
  floating = false,
) {
  const percent = Math.round(view.scale * 100);
  return {
    'aria-label': labels.controls,
    selection: (
      <>
        <Button onClick={fit}>{labels.fit}</Button>
        {!floating && (
          <Button onClick={actual} title={labels.actualSize}>
            {format(100)}
          </Button>
        )}
      </>
    ),
    zoom: {
      label: labels.zoom,
      value: percent ? format(percent) : '<' + format(1),
      controls: {
        zoomOutLabel: labels.zoomOut,
        zoomInLabel: labels.zoomIn,
        onZoomOut: view.scale > minScale ? () => move(0.8) : undefined,
        onZoomIn: view.scale < maxScale ? () => move(1.25) : undefined,
      },
    },
  };
}

export const ZoomableCanvas = forwardRef<HTMLDivElement, ZoomableCanvasProps>(
  function ZoomableCanvas(
    {
      width,
      height,
      label,
      labels: customLabels,
      guides,
      pageScroll,
      artworkGestures,
      floatingControls,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const labels = useTexts('ZoomableCanvas', zoomableCanvasTexts, customLabels);
    const { percent } = useNumbers();
    const canvas = useCanvas({ width, height });
    const navigation = useNavigation(canvas, { pageScroll, artworkGestures });
    const { x, y, scale } = canvas.view;
    const overlay = useCanvasGuides(guides, canvas, { width, height });

    return (
      <div
        {...props}
        className={classes('s2g-zoomable-canvas', className)}
        data-floating={floatingControls || undefined}
        ref={ref}
      >
        {overlay?.rulers}
        <div
          ref={canvas.viewport}
          className="s2g-zoomable-canvas-viewport"
          role="group"
          aria-label={label}
          aria-description={
            customLabels?.instructions ??
            (artworkGestures ? labels.artworkInstructions : labels.instructions)
          }
          tabIndex={0}
          data-page-scroll={pageScroll || undefined}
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
            <CanvasViewContext.Provider value={canvas}>{children}</CanvasViewContext.Provider>
          </div>
          {overlay?.lines}
        </div>
        {overlay?.fields}
        <StatusBar
          documentStatus={floatingControls ? undefined : label}
          {...canvasControls(canvas, labels, percent, floatingControls)}
        />
      </div>
    );
  },
);
