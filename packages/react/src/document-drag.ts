import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';

type Start = { pointer: number; x: number; y: number };

function insertionSlot({ currentTarget, clientX: x, clientY: y }: PointerEvent) {
  const list = currentTarget.closest('[role="tablist"]')!;
  const bounds = list.getBoundingClientRect();
  if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) return;
  const rtl = getComputedStyle(list).direction === 'rtl';
  for (const [i, pair] of Array.from(list.children).entries()) {
    const rect = pair.getBoundingClientRect();
    if (x < rect.left + rect.width / 2 !== rtl) return i;
  }
  return list.children.length;
}

export function useDocumentDrag(count: number, move: (from: number, to: number) => void) {
  const start = useRef<Start | null>(null);
  const dragged = useRef(false);
  const [drop, setDrop] = useState<number>();

  function reset() {
    start.current = null;
    setDrop(undefined);
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    if (count < 2 || event.pointerType === 'touch') return;
    const { pointerId, clientX, clientY } = event;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(pointerId);
    start.current = { pointer: pointerId, x: clientX, y: clientY };
  }

  function track(event: PointerEvent) {
    const origin = start.current;
    if (!origin || origin.pointer !== event.pointerId) return;
    if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) >= 5) dragged.current = true;
    if (dragged.current) setDrop(insertionSlot(event));
  }

  function release(event: PointerEvent, index: number) {
    if (start.current?.pointer !== event.pointerId) return;
    reset();
    if (!dragged.current) return;
    const slot = insertionSlot(event);
    if (slot !== undefined) move(index, slot > index ? slot - 1 : slot);
  }

  return {
    source(index: number, select: () => void) {
      return {
        onPointerDown: begin,
        onPointerMove: track,
        onPointerUp: (event: PointerEvent) => release(event, index),
        onLostPointerCapture: reset,
        onClick(event: MouseEvent) {
          if (!event.detail || !dragged.current) select();
        },
      };
    },
    cancel() {
      if (!start.current) return;
      dragged.current = true;
      reset();
    },
    marker(index: number) {
      if (drop === index) return 'before';
      if (drop === count && index === count - 1) return 'after';
    },
  };
}
