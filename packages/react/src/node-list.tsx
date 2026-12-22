'use client';

import { FormField } from './form-field.js';
import { portKey, type EditorNode, type Graph, type NodePort } from './node-graph.js';
import { Select } from './select.js';

function InputChoice({ graph, node, port }: { graph: Graph; node: EditorNode; port: NodePort }) {
  const { labels } = graph;
  const end = { node: node.id, port: port.id };
  const current = graph.into(end);
  const attempt = { side: 'input', anchor: end, moving: current } as const;
  const outputs = graph.ports('output').map((output) => ({
    ...output,
    key: portKey('output', output.end),
    error: graph.propose(attempt, output.end).error,
  }));

  return (
    <FormField label={port.label}>
      <Select
        value={current ? portKey('output', current.from) : ''}
        onChange={(event) => {
          const choice = outputs.find(({ key }) => key === event.currentTarget.value);
          if (choice) graph.connect(attempt, choice.end);
          else if (current) graph.disconnect(current);
        }}
      >
        <option value="">{labels.notConnected}</option>
        {outputs
          .filter((output) => !output.error || output.node.id !== node.id)
          .map(({ key, end, error }) => (
            <option key={key} value={key} disabled={!!error}>
              {graph.name('output', end)}
              {error && ` (${error.replace(/\.$/, '')})`}
            </option>
          ))}
      </Select>
    </FormField>
  );
}

export function NodeList({ graph, label }: { graph: Graph; label: string }) {
  const { labels } = graph;
  return (
    <ul role="list" aria-label={label} data-list="">
      {graph.nodes.map((node) => (
        <li key={node.id} data-node="">
          <div role="group" aria-label={node.title}>
            <strong data-title="">{node.title}</strong>
            {node.inputs?.map((port) => (
              <InputChoice key={port.id} graph={graph} node={node} port={port} />
            ))}
            {node.content && <div data-content="">{node.content}</div>}
            {node.outputs?.map((port) => {
              const names = graph.destinations({ node: node.id, port: port.id });
              return (
                <p key={port.id} data-output="">
                  <span>{port.label}</span>
                  <span>{names.length ? labels.to(names.join(', ')) : labels.notConnected}</span>
                </p>
              );
            })}
          </div>
        </li>
      ))}
    </ul>
  );
}
