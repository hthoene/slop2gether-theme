'use client';

import { useLayoutEffect, useState, type RefObject } from 'react';
import type { CanvasMode } from './node-canvas.js';
import type { Point, Pull } from './node-drag.js';
import {
  portKey,
  sameConnection,
  type EditorNode,
  type Graph,
  type NodeEndpoint,
  type PortSide,
} from './node-graph.js';

type Anchor = Point & { direction: number };
type Anchors = {
  ports: Record<string, Anchor>;
  sizes: Record<string, { width: number; height: number }>;
};

function measure(surface: HTMLElement, width: number): Anchors | undefined {
  const scale = surface.getBoundingClientRect().width / width;
  if (!scale) return;
  const result: Anchors = { ports: {}, sizes: {} };
  for (const node of surface.querySelectorAll<HTMLElement>(':scope > [data-node]')) {
    const box = node.getBoundingClientRect();
    result.sizes[node.dataset.node!] = { width: node.offsetWidth, height: node.offsetHeight };
    for (const port of node.querySelectorAll<HTMLElement>('[data-port]')) {
      const dot = port.querySelector('i')!.getBoundingClientRect();
      const x = Math.round((dot.left + dot.width / 2 - box.left) / scale);
      const y = Math.round((dot.top + dot.height / 2 - box.top) / scale);
      result.ports[port.dataset.port!] = { x, y, direction: x > node.offsetWidth / 2 ? 1 : -1 };
    }
  }
  return result;
}

/** Port positions relative to their node, so moving a node needs no new measurement. */
export function useAnchors(
  surface: RefObject<HTMLDivElement | null>,
  nodes: readonly EditorNode[],
  width: number,
) {
  const [anchors, setAnchors] = useState<Anchors>({ ports: {}, sizes: {} });
  const shape = JSON.stringify(
    nodes.map(({ id, title, inputs, outputs, width }) => [id, title, inputs, outputs, width]),
  );
  useLayoutEffect(() => {
    const node = surface.current!;
    function update() {
      const next = measure(node, width);
      if (!next) return;
      setAnchors((last) => (JSON.stringify(last) === JSON.stringify(next) ? last : next));
    }
    update();
    const observer = new ResizeObserver(update);
    for (const item of node.querySelectorAll(':scope > [data-node]')) observer.observe(item);
    return () => observer.disconnect();
  }, [surface, shape, width]);
  return anchors;
}

function curve(from: Anchor, to: Anchor) {
  const reach = Math.max(28, Math.min(160, Math.abs(to.x - from.x) / 2));
  const start = from.x + from.direction * reach;
  const end = to.x + to.direction * reach;
  return `M${from.x} ${from.y}C${start} ${from.y} ${end} ${to.y} ${to.x} ${to.y}`;
}

type WiresProps = {
  graph: Graph;
  state: CanvasMode;
  anchors: Anchors;
  nodes: readonly EditorNode[];
  pull?: Pull;
  invalid: boolean;
  width: number;
  height: number;
};

export function NodeWires(props: WiresProps) {
  const { graph, state, anchors, nodes, pull, invalid, width, height } = props;
  const { mode } = state;

  function locate(side: PortSide, end: NodeEndpoint): Anchor | undefined {
    const node = nodes.find(({ id }) => id === end.node);
    const port = anchors.ports[portKey(side, end)];
    return node && port && { ...port, x: node.x + port.x, y: node.y + port.y };
  }

  function draft() {
    if (!pull || mode?.kind !== 'connect') return;
    const fixed = locate(mode.side, mode.anchor);
    if (!fixed) return;
    const snapped =
      pull.over && !invalid && locate(mode.side === 'output' ? 'input' : 'output', pull.over);
    const loose = snapped || { x: pull.x, y: pull.y, direction: -fixed.direction };
    return curve(fixed, loose);
  }

  const wires = graph.connections.flatMap((connection) => {
    const from = locate('output', connection.from);
    const to = locate('input', connection.to);
    if (!from || !to) return [];
    const selected =
      mode?.kind === 'connection' && sameConnection(connection, mode.connection)
        ? 'selected'
        : mode?.kind === 'connect' && sameConnection(connection, mode.moving)
          ? 'moving'
          : undefined;
    const key = portKey('input', connection.to);
    return [{ key, connection, selected, path: curve(from, to) }];
  });
  // Draw the selected line above any it crosses.
  wires.sort((a, b) => Number(a.selected === 'selected') - Number(b.selected === 'selected'));
  const path = draft();

  return (
    <svg aria-hidden="true" data-wires="" viewBox={`0 0 ${width} ${height}`}>
      {wires.map(({ key, connection, selected, path }) => (
        <g
          key={key}
          data-wire={selected ?? ''}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => state.select(connection)}
        >
          <path data-hit="" d={path} />
          <path d={path} />
        </g>
      ))}
      {path && <path data-draft={invalid ? 'invalid' : ''} d={path} />}
    </svg>
  );
}
