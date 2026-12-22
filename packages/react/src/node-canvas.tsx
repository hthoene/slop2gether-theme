'use client';

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { Button } from './button.js';
import { IconButton } from './icon-button.js';
import {
  portKey,
  sameConnection,
  type Attempt,
  type EditorNode,
  type Graph,
  type NodeConnection,
  type NodeEndpoint,
  type NodePort,
  type PortSide,
} from './node-graph.js';
import { useNodeDrag, usePortDrag, type Point, type Pull } from './node-drag.js';
import { NodeWires, useAnchors } from './node-wires.js';
import { ZoomableCanvas, type ZoomableCanvasProps } from './zoomable-canvas.js';

export type Mode =
  | ({ kind: 'connect' } & Attempt)
  | { kind: 'connection'; connection: NodeConnection }
  | { kind: 'node'; id: string }
  | null;

const step = 8;
const directions = [
  { key: 'ArrowLeft', name: 'left', x: -1, y: 0, angle: 180 },
  { key: 'ArrowRight', name: 'right', x: 1, y: 0, angle: 0 },
  { key: 'ArrowUp', name: 'up', x: 0, y: -1, angle: -90 },
  { key: 'ArrowDown', name: 'down', x: 0, y: 1, angle: 90 },
] as const;

const plain = (event: KeyboardEvent) => !event.ctrlKey && !event.metaKey && !event.altKey;

function currentMode(mode: Mode, graph: Graph): Mode {
  const exists = ({ node }: NodeEndpoint) => graph.nodes.some(({ id }) => id === node);
  const connected = (item: NodeConnection) =>
    graph.connections.some((other) => sameConnection(other, item));
  if (mode?.kind === 'node') return exists({ node: mode.id, port: '' }) ? mode : null;
  if (mode?.kind === 'connection') return connected(mode.connection) ? mode : null;
  if (!mode || !exists(mode.anchor) || (mode.moving && !connected(mode.moving))) return null;
  return mode;
}

function useCanvasMode(graph: Graph, root: RefObject<HTMLDivElement | null>) {
  const { labels } = graph;
  const [stored, setMode] = useState<Mode>(null);
  const [note, setNote] = useState<string>();
  const focus = useRef<string>(undefined);
  const mode = currentMode(stored, graph);

  useLayoutEffect(() => {
    if (!focus.current) return;
    root.current?.querySelector<HTMLElement>(focus.current)?.focus({ preventScroll: true });
    focus.current = undefined;
  });

  function focusPort(side: PortSide, end: NodeEndpoint) {
    focus.current = `[data-port="${CSS.escape(portKey(side, end))}"]`;
  }

  function show(next: Mode) {
    setNote(undefined);
    setMode(next);
  }

  function begin(attempt: Attempt) {
    const targets = graph.ports(attempt.side === 'output' ? 'input' : 'output');
    const count = targets.filter(({ end }) => !graph.propose(attempt, end).error).length;
    show({ kind: 'connect', ...attempt });
    graph.announce(prompt(graph, attempt) + ' ' + labels.available(count));
  }

  function select(connection: NodeConnection, keyboard = false) {
    if (mode?.kind === 'connection' && sameConnection(connection, mode.connection)) {
      show(null);
      return;
    }
    show({ kind: 'connection', connection });
    graph.announce(labels.link(...graph.describe(connection)));
    if (keyboard) focus.current = '[data-actions] button';
    else focusPort('input', connection.to);
  }

  function selectNode(node: EditorNode) {
    if (mode?.kind === 'node' && mode.id === node.id) {
      show(null);
      return;
    }
    show({ kind: 'node', id: node.id });
    graph.announce(labels.position(node.title, node.x, node.y));
  }

  function connect(attempt: Attempt, target: NodeEndpoint, keep: boolean) {
    const error = graph.connect(attempt, target);
    if (!error || !keep) setMode(null);
    setNote(error);
  }

  function remove(connection: NodeConnection) {
    graph.disconnect(connection);
    focusPort('input', connection.to);
    show(null);
  }

  function cancel() {
    if (mode?.kind === 'connect') {
      graph.announce(labels.unchanged);
      focusPort(mode.side, mode.anchor);
    } else if (mode?.kind === 'connection') focusPort('input', mode.connection.to);
    show(null);
  }

  function change(connection: NodeConnection, side: PortSide) {
    begin(
      side === 'input'
        ? { side: 'output', anchor: connection.from, moving: connection }
        : { side: 'input', anchor: connection.to, moving: connection },
    );
    focusPort(side, side === 'input' ? connection.to : connection.from);
  }

  return { mode, note, begin, select, selectNode, connect, remove, cancel, change };
}

export type CanvasMode = ReturnType<typeof useCanvasMode>;

function prompt({ labels, name }: Graph, { side, anchor }: Attempt) {
  return side === 'output'
    ? labels.chooseInput(name('output', anchor))
    : labels.chooseOutput(name('input', anchor));
}

type ActionsProps = {
  graph: Graph;
  state: CanvasMode;
  error?: string;
  move: (node: EditorNode, x: number, y: number) => void;
};

function CanvasActions({ graph, state, error, move }: ActionsProps) {
  const { labels } = graph;
  const { mode } = state;
  let text = labels.idle;
  let actions;
  if (mode?.kind === 'connect') {
    text = prompt(graph, mode);
    actions = <Button onClick={state.cancel}>{labels.cancel}</Button>;
  } else if (mode?.kind === 'connection') {
    const { connection } = mode;
    text = labels.link(...graph.describe(connection));
    actions = (
      <>
        <Button onClick={() => state.change(connection, 'output')}>{labels.changeOutput}</Button>
        <Button onClick={() => state.change(connection, 'input')}>{labels.changeInput}</Button>
        <Button onClick={() => state.remove(connection)}>{labels.remove}</Button>
      </>
    );
  } else if (mode?.kind === 'node') {
    const node = graph.nodes.find(({ id }) => id === mode.id)!;
    text = labels.position(node.title, node.x, node.y);
    actions = directions.map(({ name, x, y, angle }) => (
      <IconButton key={name} label={labels[name]} onClick={() => move(node, x * step, y * step)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path transform={`rotate(${angle} 12 12)`} d="M4 12h16m-7-7 7 7-7 7" />
        </svg>
      </IconButton>
    ));
  }
  const problem = error ?? state.note;
  return (
    <div data-actions="" role="group" aria-label={text}>
      <p data-error={problem ? '' : undefined}>{problem ?? text}</p>
      {actions && <div dir="ltr">{actions}</div>}
    </div>
  );
}

type PortProps = {
  graph: Graph;
  state: CanvasMode;
  node: EditorNode;
  port: NodePort;
  side: PortSide;
  over?: Pull['over'];
  drag: ReturnType<typeof usePortDrag>;
};

function Port({ graph, state, node, port, side, over, drag }: PortProps) {
  const { labels } = graph;
  const { mode } = state;
  const end = { node: node.id, port: port.id };
  const key = portKey(side, end);
  const incoming = side === 'input' ? graph.into(end) : undefined;
  const names = side === 'input' ? [] : graph.destinations(end);
  const attempt = mode?.kind === 'connect' ? mode : undefined;
  const target = attempt && attempt.side !== side;
  const error = target ? graph.propose(attempt, end).error : undefined;
  const selected = mode?.kind === 'connection' ? mode.connection : undefined;
  const active =
    (attempt?.side === side && portKey(side, attempt.anchor) === key) ||
    (selected && portKey(side, side === 'input' ? selected.to : selected.from) === key);
  const linked = incoming
    ? labels.from(graph.name('output', incoming.from))
    : names.length
      ? labels.to(names.join(', '))
      : labels.notConnected;

  function activate(keyboard: boolean) {
    if (attempt && target) state.connect(attempt, end, true);
    else if (attempt && active) state.cancel();
    else if (incoming) state.select(incoming, keyboard);
    else state.begin({ side, anchor: end });
  }

  return (
    <button
      type="button"
      data-port={key}
      data-side={side}
      data-linked={incoming || names.length ? '' : undefined}
      data-target={target ? (error ? 'invalid' : 'valid') : undefined}
      data-over={over && portKey(side, over) === key && target ? '' : undefined}
      aria-pressed={!!active}
      aria-disabled={error ? true : undefined}
      aria-label={`${labels[side](port.label, node.title)}. ${linked}`}
      aria-description={error ?? (incoming && !attempt ? labels.inputHint : undefined)}
      {...drag.handlers(side, end)}
      onClick={(event) => {
        if (event.detail && drag.moved()) return;
        activate(!event.detail);
      }}
      onKeyDown={(event) => {
        if (!plain(event)) return;
        if (event.key.startsWith('Arrow')) {
          event.preventDefault();
          event.stopPropagation();
          if (attempt) focusTarget(event);
        } else if (incoming && (event.key === 'Delete' || event.key === 'Backspace')) {
          event.preventDefault();
          state.remove(incoming);
        }
      }}
    >
      <i aria-hidden="true" />
      <span>{port.label}</span>
    </button>
  );
}

function focusTarget(event: KeyboardEvent<HTMLElement>) {
  const surface = event.currentTarget.closest('[data-surface]')!;
  const ports = [...surface.querySelectorAll<HTMLElement>('[data-port]')].filter(
    (item) => item === event.currentTarget || item.dataset.target === 'valid',
  );
  const offset = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
  const index = ports.indexOf(event.currentTarget) + offset;
  ports.at(index % ports.length)?.focus({ preventScroll: true });
}

export type NodeCanvasProps = {
  graph: Graph;
  label: string;
  width: number;
  height: number;
  onNodeMove: (id: string, position: Point) => void;
  canvasLabels?: ZoomableCanvasProps['labels'];
};

export function NodeCanvas(props: NodeCanvasProps) {
  const { graph, label, width, height, onNodeMove, canvasLabels } = props;
  const root = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const state = useCanvasMode(graph, root);
  const { mode } = state;
  const anchors = useAnchors(surface, graph.nodes, width);
  const ports = usePortDrag(surface, width, graph, state);

  function place(node: EditorNode, x: number, y: number) {
    const size = anchors.sizes[node.id] ?? { width: 0, height: 0 };
    return {
      x: Math.max(0, Math.min(width - size.width, Math.round(x / step) * step)),
      y: Math.max(0, Math.min(height - size.height, Math.round(y / step) * step)),
    };
  }

  function commit(node: EditorNode, { x, y }: Point) {
    if (x === node.x && y === node.y) return;
    onNodeMove(node.id, { x, y });
    graph.announce(graph.labels.position(node.title, x, y));
  }

  const move = (node: EditorNode, x: number, y: number) =>
    commit(node, place(node, node.x + x, node.y + y));
  const drag = useNodeDrag(surface, width, place, commit);
  const nodes = graph.nodes.map((node) =>
    node.id === drag.preview?.id ? { ...node, x: drag.preview.x, y: drag.preview.y } : node,
  );
  const pull = mode?.kind === 'connect' ? ports.pull : undefined;
  const over =
    pull?.over && mode?.kind === 'connect' ? graph.propose(mode, pull.over).error : undefined;

  return (
    <div
      ref={root}
      data-canvas=""
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !(mode || drag.preview || state.note)) return;
        event.preventDefault();
        event.stopPropagation();
        ports.stop();
        if (drag.preview) drag.stop();
        else state.cancel();
      }}
    >
      <CanvasActions graph={graph} state={state} error={over} move={move} />
      <ZoomableCanvas label={label} width={width} height={height} labels={canvasLabels}>
        <div
          ref={surface}
          data-surface=""
          data-connecting={mode?.kind === 'connect' ? '' : undefined}
        >
          <NodeWires {...{ graph, state, anchors, nodes, pull, width, height }} invalid={!!over} />
          {nodes.map((node, index) => (
            <div
              key={node.id}
              role="group"
              aria-label={node.title}
              data-node={node.id}
              data-selected={mode?.kind === 'node' && mode.id === node.id ? '' : undefined}
              style={{ left: node.x, top: node.y, width: node.width ?? 192 }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                data-title=""
                aria-pressed={mode?.kind === 'node' && mode.id === node.id}
                aria-description={graph.labels.nodeHint}
                {...drag.handlers(graph.nodes[index])}
                onClick={(event) => {
                  if (!event.detail || !drag.moved()) state.selectNode(node);
                }}
                onKeyDown={(event) => {
                  const arrow = directions.find(({ key }) => key === event.key);
                  if (!arrow || !plain(event)) return;
                  event.preventDefault();
                  event.stopPropagation();
                  const distance = step * (event.shiftKey ? 5 : 1);
                  move(graph.nodes[index], arrow.x * distance, arrow.y * distance);
                }}
              >
                {node.title}
              </button>
              {(node.inputs?.length || node.outputs?.length) && (
                <div data-ports="">
                  {(['input', 'output'] as const).map((side) => (
                    <div key={side}>
                      {(side === 'input' ? node.inputs : node.outputs)?.map((port) => (
                        <Port
                          key={port.id}
                          {...{ graph, state, node, port, side, drag: ports, over: pull?.over }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              )}
              {node.content && (
                <div
                  data-content=""
                  onKeyDown={(event) => {
                    if (plain(event) && event.key !== 'Escape') event.stopPropagation();
                  }}
                >
                  {node.content}
                </div>
              )}
            </div>
          ))}
        </div>
      </ZoomableCanvas>
    </div>
  );
}
