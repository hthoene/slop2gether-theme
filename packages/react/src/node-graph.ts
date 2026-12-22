import type { ReactNode } from 'react';

export type NodePort = { id: string; label: string };

export type EditorNode = {
  id: string;
  title: string;
  x: number;
  y: number;
  width?: number;
  inputs?: readonly NodePort[];
  outputs?: readonly NodePort[];
  content?: ReactNode;
};

export type NodeEndpoint = { node: string; port: string };
export type NodeConnection = { from: NodeEndpoint; to: NodeEndpoint };
export type NodeConnectionChange = {
  added?: NodeConnection;
  removed: readonly NodeConnection[];
};

export type PortSide = 'input' | 'output';

/** The fixed end of a new connection, or of an existing one that gets another end. */
export type Attempt = { side: PortSide; anchor: NodeEndpoint; moving?: NodeConnection };

export const nodeGraphTexts = {
  idle: 'Drag from port to port, or choose one port and then the other.',
  notConnected: 'Not connected',
  cancel: 'Cancel',
  changeOutput: 'Change output',
  changeInput: 'Change input',
  remove: 'Remove',
  left: 'Move left',
  right: 'Move right',
  up: 'Move up',
  down: 'Move down',
  alreadyConnected: 'Already connected.',
  unchanged: 'Connections unchanged.',
  nodeHint: 'Arrow keys move this step.',
  inputHint: 'Enter selects the connection. Delete removes it.',
  input: (port: string, node: string) => `${port}, input of ${node}`,
  output: (port: string, node: string) => `${port}, output of ${node}`,
  from: (name: string) => `From ${name}`,
  to: (names: string) => `To ${names}`,
  link: (from: string, to: string) => `${from} to ${to}`,
  position: (node: string, x: number, y: number) => `${node} at X ${x}, Y ${y}`,
  chooseInput: (from: string) => `Choose an input for ${from}.`,
  chooseOutput: (to: string) => `Choose an output for ${to}.`,
  available: (count: number) => `${count} available. Arrow keys move between them.`,
  connected: (from: string, to: string) => `${from} connected to ${to}.`,
  removed: (from: string, to: string) => `${from} disconnected from ${to}.`,
};

export type NodeEditorLabels = typeof nodeGraphTexts;

export const portKey = (side: PortSide, { node, port }: NodeEndpoint) =>
  JSON.stringify([side, node, port]);

const sameEnd = (a: NodeEndpoint, b: NodeEndpoint) => a.node === b.node && a.port === b.port;

export function sameConnection(a: NodeConnection, b?: NodeConnection) {
  return !!b && sameEnd(a.from, b.from) && sameEnd(a.to, b.to);
}

export function createsLoop(connection: NodeConnection, connections: readonly NodeConnection[]) {
  const reached = new Set([connection.to.node]);
  // A set also visits the entries added while iterating.
  for (const id of reached) {
    if (id === connection.from.node) return true;
    for (const { from, to } of connections) if (from.node === id) reached.add(to.node);
  }
  return false;
}

export type GraphOptions = {
  nodes: readonly EditorNode[];
  connections: readonly NodeConnection[];
  connectionError?: (
    connection: NodeConnection,
    others: readonly NodeConnection[],
  ) => string | undefined;
  onConnectionsChange: (
    connections: readonly NodeConnection[],
    change: NodeConnectionChange,
  ) => void;
};

export function createGraph(
  { nodes, connections, connectionError, onConnectionsChange }: GraphOptions,
  labels: NodeEditorLabels,
  announce: (text: string) => void,
) {
  function ports(side: PortSide) {
    return nodes.flatMap((node) =>
      ((side === 'input' ? node.inputs : node.outputs) ?? []).map((port) => ({
        end: { node: node.id, port: port.id },
        port,
        node,
      })),
    );
  }

  function name(side: PortSide, end: NodeEndpoint) {
    const node = nodes.find(({ id }) => id === end.node);
    const list = (side === 'input' ? node?.inputs : node?.outputs) ?? [];
    const label = list.find(({ id }) => id === end.port)?.label ?? end.port;
    if (!node) return label;
    return list.length === 1 ? node.title : `${node.title}, ${label}`;
  }

  function describe({ from, to }: NodeConnection): [string, string] {
    return [name('output', from), name('input', to)];
  }

  function propose({ side, anchor, moving }: Attempt, target: NodeEndpoint) {
    const connection =
      side === 'output' ? { from: anchor, to: target } : { from: target, to: anchor };
    const others = connections.filter(
      (item) => !sameConnection(item, moving) && !sameEnd(item.to, connection.to),
    );
    const unchanged = sameConnection(connection, moving);
    const error = unchanged
      ? undefined
      : connections.some((item) => sameConnection(item, connection))
        ? labels.alreadyConnected
        : connectionError?.(connection, others);
    return { connection, others, unchanged, error };
  }

  function connect(attempt: Attempt, target: NodeEndpoint) {
    const { connection, others, unchanged, error } = propose(attempt, target);
    if (error) {
      const text = `${labels.link(...describe(connection))}: ${error}`;
      announce(text);
      return text;
    }
    if (unchanged) {
      announce(labels.unchanged);
      return;
    }
    const removed = connections.filter((item) => !others.includes(item));
    const messages = removed
      .filter((item) => !sameConnection(item, attempt.moving))
      .map((item) => labels.removed(...describe(item)));
    announce([labels.connected(...describe(connection)), ...messages].join(' '));
    onConnectionsChange([...others, connection], { added: connection, removed });
  }

  function disconnect(connection: NodeConnection) {
    announce(labels.removed(...describe(connection)));
    onConnectionsChange(
      connections.filter((item) => !sameConnection(item, connection)),
      { removed: [connection] },
    );
  }

  const into = (end: NodeEndpoint) => connections.find(({ to }) => sameEnd(to, end));
  const destinations = (end: NodeEndpoint) =>
    connections.filter(({ from }) => sameEnd(from, end)).map(({ to }) => name('input', to));

  return {
    nodes,
    connections,
    labels,
    announce,
    ports,
    name,
    describe,
    propose,
    connect,
    disconnect,
    into,
    destinations,
  };
}

export type Graph = ReturnType<typeof createGraph>;
