import { useRef, useState, type PointerEvent, type RefObject } from 'react';
import type { CanvasMode } from './node-canvas.js';
import type { Attempt, EditorNode, Graph, NodeEndpoint, PortSide } from './node-graph.js';

export type Point = { x: number; y: number };
export type Pull = Point & { over?: NodeEndpoint };

type Surface = RefObject<HTMLDivElement | null>;

/** Follow the primary pointer after a small distance so taps stay taps. */
function useDrag<T>(
  surface: Surface,
  width: number,
  handlers: {
    start: (item: T) => void;
    move: (item: T, distance: Point, at: Point, event: PointerEvent) => void;
    end: (item: T, distance: Point, event: PointerEvent) => void;
    cancel: () => void;
  },
) {
  const active = useRef<{ id: number; item: T; x: number; y: number; moved: boolean } | null>(null);
  const moved = useRef(false);

  function distance(event: PointerEvent) {
    const rect = surface.current!.getBoundingClientRect();
    const scale = rect.width / width;
    const { x, y } = active.current!;
    return {
      from: { x: (event.clientX - x) / scale, y: (event.clientY - y) / scale },
      at: { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale },
    };
  }

  function stop() {
    if (active.current?.moved) handlers.cancel();
    active.current = null;
  }

  function lost(event: PointerEvent) {
    if (active.current?.id === event.pointerId) stop();
  }

  return {
    stop,
    moved: () => moved.current,
    listen: (item: T) => ({
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (!event.isPrimary || event.button !== 0 || active.current) return;
        moved.current = false;
        event.currentTarget.focus({ preventScroll: true });
        event.currentTarget.setPointerCapture(event.pointerId);
        const { pointerId: id, clientX: x, clientY: y } = event;
        active.current = { id, item, x, y, moved: false };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const drag = active.current;
        if (drag?.id !== event.pointerId) return;
        if (!drag.moved) {
          if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
          drag.moved = true;
          moved.current = true;
          handlers.start(drag.item);
        }
        const { from, at } = distance(event);
        handlers.move(drag.item, from, at, event);
      },
      onPointerUp(event: PointerEvent<HTMLElement>) {
        const drag = active.current;
        if (drag?.id !== event.pointerId) return;
        const { from } = distance(event);
        active.current = null;
        if (drag.moved) handlers.end(drag.item, from, event);
      },
      onPointerCancel: lost,
      onLostPointerCapture: lost,
    }),
  };
}

export function useNodeDrag(
  surface: Surface,
  width: number,
  place: (node: EditorNode, x: number, y: number) => Point,
  commit: (node: EditorNode, position: Point) => void,
) {
  const [preview, setPreview] = useState<Point & { id: string }>();
  const drag = useDrag<EditorNode>(surface, width, {
    start() {},
    move: (node, by) => setPreview({ id: node.id, ...place(node, node.x + by.x, node.y + by.y) }),
    end(node, by) {
      setPreview(undefined);
      commit(node, place(node, node.x + by.x, node.y + by.y));
    },
    cancel: () => setPreview(undefined),
  });
  return { preview, handlers: drag.listen, moved: drag.moved, stop: drag.stop };
}

export function usePortDrag(surface: Surface, width: number, graph: Graph, state: CanvasMode) {
  const [pull, setPull] = useState<Pull>();

  // Picking up a connected input takes its connection along.
  function attemptFrom({ side, end }: { side: PortSide; end: NodeEndpoint }): Attempt {
    const moving = side === 'input' ? graph.into(end) : undefined;
    return moving ? { side: 'output', anchor: moving.from, moving } : { side, anchor: end };
  }

  function find(event: PointerEvent, attempt: Attempt): NodeEndpoint | undefined {
    const wanted = attempt.side === 'output' ? 'input' : 'output';
    const element = surface.current!.ownerDocument.elementFromPoint(event.clientX, event.clientY);
    if (!element || !surface.current!.contains(element)) return;
    const key = element.closest<HTMLElement>('[data-port]')?.dataset.port;
    if (key) {
      const [side, node, port] = JSON.parse(key) as [PortSide, string, string];
      return side === wanted ? { node, port } : undefined;
    }
    // A node with only one matching port accepts the drop anywhere on its surface.
    const id = element.closest<HTMLElement>('[data-node]')?.dataset.node;
    const ports = graph.ports(wanted).filter(({ node }) => node.id === id);
    return ports.length === 1 ? ports[0].end : undefined;
  }

  const drag = useDrag<{ side: PortSide; end: NodeEndpoint }>(surface, width, {
    start: (item) => state.begin(attemptFrom(item)),
    move: (item, _, at, event) => setPull({ ...at, over: find(event, attemptFrom(item)) }),
    end(item, _, event) {
      const attempt = attemptFrom(item);
      const over = find(event, attempt);
      setPull(undefined);
      if (over) state.connect(attempt, over, false);
      else state.cancel();
    },
    cancel() {
      setPull(undefined);
      state.cancel();
    },
  });

  return {
    pull,
    stop: drag.stop,
    moved: drag.moved,
    handlers: (side: PortSide, end: NodeEndpoint) => drag.listen({ side, end }),
  };
}
