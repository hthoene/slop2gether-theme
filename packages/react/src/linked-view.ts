import { useRef, type PointerEvent } from 'react';

export type Point = { x: number; y: number };
type Size = { width: number; height: number };

export type LinkedImagesView = {
  /** Magnification relative to the fitted image. */
  zoom: number;
  /** Shared center as fractions of the image. */
  x: number;
  y: number;
  /** Individual corrections, keyed by image ID. */
  offsets?: Record<string, Point>;
};

export const fittedView: LinkedImagesView = { zoom: 1, x: 0.5, y: 0.5 };

export function fitImage(image: Size, stage: Size) {
  const scale = Math.min(stage.width / image.width, stage.height / image.height);
  return { width: image.width * scale, height: image.height * scale, scale };
}

function clampAxis(value: number, stage: number, length: number) {
  if (length <= stage) return 0.5;
  const margin = stage / (2 * length);
  return Math.max(margin, Math.min(1 - margin, value));
}

/** Resolve the shared view for one image without showing space beyond its edges. */
export function imageCenter(view: LinkedImagesView, id: string, fit: Size, stage: Size): Point {
  const offset = view.offsets?.[id];
  return {
    x: clampAxis(view.x + (offset?.x ?? 0), stage.width, fit.width * view.zoom),
    y: clampAxis(view.y + (offset?.y ?? 0), stage.height, fit.height * view.zoom),
  };
}

export type Pane = { id: string; fit: Size; stage: Size };

/** Zoom around a point in one pane, given as a distance from its center, and pan by the rest. */
export function moveView(
  view: LinkedImagesView,
  { id, fit, stage }: Pane,
  move: { zoom?: number; from?: Point; to?: Point; linked?: boolean },
): LinkedImagesView {
  const { zoom = view.zoom, from = { x: 0, y: 0 }, linked = true } = move;
  const to = move.to ?? from;
  const before = imageCenter(view, id, fit, stage);
  const offset = view.offsets?.[id] ?? { x: 0, y: 0 };
  const center = {
    x: before.x + from.x / (fit.width * view.zoom) - to.x / (fit.width * zoom),
    y: before.y + from.y / (fit.height * view.zoom) - to.y / (fit.height * zoom),
  };
  const next = imageCenter({ zoom, ...center }, id, fit, stage);
  if (linked) return { ...view, zoom, x: next.x - offset.x, y: next.y - offset.y };
  const offsets = { ...view.offsets, [id]: { x: next.x - view.x, y: next.y - view.y } };
  return { ...view, zoom, offsets };
}

function position(node: HTMLElement, event: Point): Point {
  const rect = node.getBoundingClientRect();
  return { x: event.x - rect.left - rect.width / 2, y: event.y - rect.top - rect.height / 2 };
}

function pinch([first, second]: Point[]) {
  if (!second) return { middle: first, span: 1 };
  return {
    middle: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    span: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)),
  };
}

export { position as pointIn };

export function useStagePointers(
  move: (factor: number, from: Point, to: Point) => void,
  tap: (point: Point) => void,
) {
  const pointers = useRef(new Map<number, Point>());
  const start = useRef<Point | null>(null);

  function finish(event: PointerEvent) {
    pointers.current.delete(event.pointerId);
    start.current = null;
  }

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0 || pointers.current.size >= 2) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const point = position(event.currentTarget, event.nativeEvent);
      start.current = pointers.current.size ? null : point;
      pointers.current.set(event.pointerId, point);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const active = pointers.current;
      if (!active.has(event.pointerId)) return;
      const next = position(event.currentTarget, event.nativeEvent);
      const origin = start.current;
      if (origin && Math.hypot(next.x - origin.x, next.y - origin.y) < 4) return;
      start.current = null;
      const before = pinch([...active.values()]);
      active.set(event.pointerId, next);
      const after = pinch([...active.values()]);
      move(after.span / before.span, before.middle, after.middle);
    },
    onPointerUp(event: PointerEvent) {
      const point = start.current;
      finish(event);
      if (point) tap(point);
    },
    onPointerCancel: finish,
    onLostPointerCapture: finish,
  };
}
