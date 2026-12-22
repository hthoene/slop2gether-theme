'use client';

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { classes, type ControlProps } from './control.js';
import { NodeCanvas } from './node-canvas.js';
import {
  createGraph,
  nodeGraphTexts,
  type GraphOptions,
  type NodeEditorLabels,
} from './node-graph.js';
import { NodeList } from './node-list.js';
import type { ZoomableCanvasProps } from './zoomable-canvas.js';
import { useTexts } from './language.js';

export const nodeEditorTexts = {
  ...nodeGraphTexts,
};

export { createsLoop } from './node-graph.js';
export type {
  EditorNode,
  NodeConnection,
  NodeConnectionChange,
  NodeEditorLabels,
  NodeEndpoint,
  NodePort,
} from './node-graph.js';

export type NodeEditorProps = Omit<ControlProps<'div'>, 'children'> &
  GraphOptions & {
    label: string;
    width: number;
    height: number;
    onNodeMove: (id: string, position: { x: number; y: number }) => void;
    view?: 'auto' | 'canvas' | 'list';
    labels?: Partial<NodeEditorLabels> & { canvas?: ZoomableCanvasProps['labels'] };
  };

// Below this width, fitted nodes become too small to read or tap.
const canvasWidth = 704;

export const NodeEditor = forwardRef<HTMLDivElement, NodeEditorProps>(function NodeEditor(
  {
    label,
    width,
    height,
    nodes,
    connections,
    connectionError,
    onConnectionsChange,
    onNodeMove,
    view = 'auto',
    labels,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('NodeEditor', nodeEditorTexts, labels);
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const [compact, setCompact] = useState(false);
  const [message, setMessage] = useState({ text: '', count: 0 });

  useLayoutEffect(() => {
    const node = root.current!;
    const measure = () => node.clientWidth && setCompact(node.clientWidth < canvasWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const graph = createGraph(
    { nodes, connections, connectionError, onConnectionsChange },
    texts,
    (text) => setMessage(({ count }) => ({ text, count: count + 1 })),
  );
  const list = view === 'list' || (view === 'auto' && compact);

  return (
    <div {...props} ref={root} className={classes('s2g-node-editor', className)}>
      {list ? (
        <NodeList graph={graph} label={label} />
      ) : (
        <NodeCanvas
          graph={graph}
          label={label}
          width={width}
          height={height}
          onNodeMove={onNodeMove}
          canvasLabels={labels?.canvas}
        />
      )}
      <div role="status">
        <span key={message.count}>{message.text}</span>
      </div>
    </div>
  );
});
