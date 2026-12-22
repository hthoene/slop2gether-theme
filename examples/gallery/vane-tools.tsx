import { useRef, useState, type PointerEvent } from 'react';
import type { PathPosition } from '@slop2gether/react';
import type { Entry } from './vane-document';
import type { Box } from './vane-geometry';
import type { Tool } from './vane-state';

const near = (a: PathPosition, b: PathPosition) => Math.hypot(a.x - b.x, a.y - b.y);

export function boxBetween(from: PathPosition, to: PathPosition): Box {
  return {
    x: Math.min(from.x, to.x),
    y: Math.min(from.y, to.y),
    width: Math.abs(to.x - from.x),
    height: Math.abs(to.y - from.y),
  };
}

/** Shift draws squares and circles from the starting corner. */
function evenBox(from: PathPosition, to: PathPosition) {
  const side = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
  const sign = (value: number) => (value < 0 ? -1 : 1);
  return boxBetween(from, {
    x: from.x + side * sign(to.x - from.x),
    y: from.y + side * sign(to.y - from.y),
  });
}

type Gesture = {
  pointer: number;
  x: number;
  y: number;
  from: PathPosition;
  hit?: Entry;
  moved: boolean;
};

type Props = {
  tool: Exclude<Tool, 'pen' | 'points'>;
  label: string;
  hit: (at: PathPosition, reach: number) => Entry | undefined;
  onPick: (entry: Entry | undefined, add: boolean) => void;
  onMove: (dx: number, dy: number, scale: number, done: boolean) => void;
  onArea: (area: Box, add: boolean) => void;
  onDraw: (box: Box) => void;
  onCancel: () => void;
  onOpen: (entry: Entry) => void;
};

/** Takes clicks and drags for every tool except the two that work on points. */
export function VaneSurface({ tool, label, hit, ...actions }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [area, setArea] = useState<Box | null>(null);
  const [over, setOver] = useState(false);
  const drawing = tool !== 'move';

  function locate(event: { clientX: number; clientY: number }) {
    const frame = root.current!.parentElement!;
    const { left, top, width } = frame.getBoundingClientRect();
    const scale = width / frame.offsetWidth || 1;
    return { at: { x: (event.clientX - left) / scale, y: (event.clientY - top) / scale }, scale };
  }

  function cancel() {
    if (!gesture.current) return;
    gesture.current = null;
    setArea(null);
    actions.onCancel();
  }

  function finish(event: PointerEvent) {
    const active = gesture.current;
    if (active?.pointer !== event.pointerId) return;
    const { at, scale } = locate(event);
    gesture.current = null;
    setArea(null);
    const dx = at.x - active.from.x;
    const dy = at.y - active.from.y;
    if (drawing) {
      const box = event.shiftKey ? evenBox(active.from, at) : boxBetween(active.from, at);
      // A tap places a shape of a usable size.
      actions.onDraw(
        active.moved && box.width > 1 && box.height > 1
          ? box
          : { x: active.from.x - 30, y: active.from.y - 30, width: 60, height: 60 },
      );
    } else if (!active.moved) {
      if (!active.hit) actions.onPick(undefined, event.shiftKey);
    } else if (active.hit) {
      actions.onMove(dx, dy, scale, true);
    } else {
      actions.onArea(boxBetween(active.from, at), event.shiftKey);
    }
  }

  return (
    <div
      ref={root}
      className="vane-surface"
      role="application"
      aria-label={label}
      tabIndex={0}
      data-tool={tool}
      data-over={over || undefined}
      onPointerDown={(event) => {
        if (gesture.current || !event.isPrimary || event.button !== 0) return;
        const { at, scale } = locate(event);
        const found = drawing
          ? undefined
          : hit(at, (event.pointerType === 'touch' ? 12 : 4) / scale);
        event.currentTarget.setPointerCapture(event.pointerId);
        const { pointerId: pointer, clientX: x, clientY: y } = event;
        gesture.current = { pointer, x, y, from: at, hit: found, moved: false };
        if (found) actions.onPick(found, event.shiftKey);
      }}
      onPointerMove={(event) => {
        const active = gesture.current;
        const { at, scale } = locate(event);
        if (!active) {
          if (event.pointerType !== 'touch' && !drawing) setOver(!!hit(at, 4 / scale));
          return;
        }
        if (event.pointerId !== active.pointer) return;
        const travelled = near({ x: event.clientX, y: event.clientY }, active);
        active.moved ||= travelled >= (event.pointerType === 'touch' ? 6 : 3);
        if (!active.moved) return;
        if (active.hit) actions.onMove(at.x - active.from.x, at.y - active.from.y, scale, false);
        else if (event.shiftKey && drawing) setArea(evenBox(active.from, at));
        else setArea(boxBetween(active.from, at));
      }}
      onPointerUp={finish}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onDoubleClick={(event) => {
        const { at, scale } = locate(event);
        const found = drawing ? undefined : hit(at, 4 / scale);
        if (found) actions.onOpen(found);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !gesture.current) return;
        event.stopPropagation();
        cancel();
      }}
    >
      {area && (
        <span
          data-shape={drawing ? tool : undefined}
          style={{
            left: `calc(var(--vane-edge) + ${area.x}px)`,
            top: `calc(var(--vane-edge) + ${area.y}px)`,
            width: area.width,
            height: area.height,
          }}
        />
      )}
    </div>
  );
}
