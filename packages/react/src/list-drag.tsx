'use client';

import { useEffect, useLayoutEffect, useState, type PointerEvent } from 'react';

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type Point = { clientX: number; clientY: number };
type ScrollTarget = { element: Element; distance: number };

function scrollAreas(list: HTMLElement) {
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
  list: HTMLElement;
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

function trackDrag<From, To>(
  source: DragSource,
  from: From,
  locate: (list: HTMLElement, from: From, point: Point) => To | undefined,
  setTarget: (target: To | undefined) => void,
) {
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
    setTarget(locate(source.list, from, point));
    frame = requestAnimationFrame(tick);
  }

  function track({ clientX, clientY }: Point) {
    point = { clientX, clientY };
    const area = dragArea(source, point);
    setTarget(area ? locate(source.list, from, point) : undefined);
    if (!area?.target || !area.speed) return stop();
    if (frame === undefined) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  return { ...source, from, track, stop };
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

export function useListDrag<From, To>(
  selector: string,
  valid: (from: From) => boolean,
  locate: (list: HTMLElement, from: From, point: Point) => To | undefined,
  move?: (from: From, target: To) => void,
) {
  const [drag, setDrag] = useState<ReturnType<typeof trackDrag<From, To>> | null>(null);
  const [target, setTarget] = useState<To>();
  const enabled = !!move && (!drag || valid(drag.from));
  useDragCancellation(drag, enabled, setDrag);

  function start(event: PointerEvent<SVGSVGElement>, from: From) {
    if (!move || drag || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    const { currentTarget: grip, pointerId } = event;
    grip.setPointerCapture(pointerId);
    const list = grip.closest<HTMLElement>(selector)!;
    const source = { grip, pointerId, list, areas: scrollAreas(list) };
    setDrag(trackDrag(source, from, locate, setTarget));
    setTarget(undefined);
  }

  function update(event: PointerEvent<SVGSVGElement>) {
    if (!move || drag?.pointerId !== event.pointerId || !enabled) return;
    if (event.type === 'pointermove') return drag.track(event);
    drag.stop();
    const to = dragArea(drag, event) ? locate(drag.list, drag.from, event) : undefined;
    setDrag(null);
    if (to !== undefined) move(drag.from, to);
  }

  function cancel(event: PointerEvent<SVGSVGElement>) {
    if (drag?.pointerId === event.pointerId) setDrag(null);
  }

  return { from: drag?.from, target: drag ? target : undefined, start, update, cancel };
}

export function DragGrip<From>({
  className,
  from,
  drag,
}: {
  className: string;
  from: From;
  drag: Pick<ReturnType<typeof useListDrag<From, unknown>>, 'start' | 'update' | 'cancel'>;
}) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 16 16"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      onPointerDown={(event) => drag.start(event, from)}
      onPointerMove={drag.update}
      onPointerUp={drag.update}
      onPointerCancel={drag.cancel}
      onLostPointerCapture={drag.cancel}
    >
      <path d="M5 3h0 M11 3h0 M5 8h0 M11 8h0 M5 13h0 M11 13h0" />
    </svg>
  );
}
