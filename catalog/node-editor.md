# NodeEditor

Arrange processing steps and wire their named inputs and outputs, for example in an image,
audio or data workflow. Each input takes one connection. An output can feed several inputs.
The canvas builds on [ZoomableCanvas](zoomable-canvas.md). In narrow containers, a step list
offers the same connections. Load the base and `node-editor.css` or the full theme.

## HTML

The step list works with native fields. Give each step a named group and list the outputs
allowed for each input. Disable choices that are not possible and add the reason.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-node-editor">
    <ul role="list" aria-label="Print development" data-list>
      <li data-node>
        <div role="group" aria-label="Tone">
          <strong data-title>Tone</strong>
          <div class="s2g-form-field">
            <label for="tone-picture">Picture</label>
            <select class="s2g-select" id="tone-picture">
              <option value="">Not connected</option>
              <option value="scan" selected>Negative scan</option>
              <option value="print" disabled>Print (This would create a loop)</option>
            </select>
          </div>
          <p data-output><span>Result</span> <span>To Print</span></p>
        </div>
      </li>
    </ul>
  </div>
</div>
```

The interactive canvas needs the behavior described below. Use React or implement the same
pointer, keyboard and announcement rules.

## React

```tsx
import { useState } from 'react';
import {
  createsLoop,
  NodeEditor,
  type EditorNode,
  type NodeConnection,
} from '@slop2gether/react/node-editor';

export function PrintFlow() {
  const [nodes, setNodes] = useState<EditorNode[]>([
    { id: 'scan', title: 'Scan', x: 24, y: 40, outputs: [{ id: 'image', label: 'Image' }] },
    {
      id: 'tone',
      title: 'Tone',
      x: 304,
      y: 80,
      inputs: [{ id: 'image', label: 'Image' }],
      outputs: [{ id: 'result', label: 'Result' }],
    },
    { id: 'print', title: 'Print', x: 584, y: 40, inputs: [{ id: 'image', label: 'Image' }] },
  ]);
  const [connections, setConnections] = useState<readonly NodeConnection[]>([
    { from: { node: 'scan', port: 'image' }, to: { node: 'tone', port: 'image' } },
  ]);
  return (
    <NodeEditor
      label="Print flow"
      width={800}
      height={320}
      nodes={nodes}
      connections={connections}
      connectionError={(connection, others) =>
        createsLoop(connection, others) ? 'This would create a loop.' : undefined
      }
      onConnectionsChange={setConnections}
      onNodeMove={(id, position) =>
        setNodes(nodes.map((node) => (node.id === id ? { ...node, ...position } : node)))
      }
    />
  );
}
```

- **Data** — The application owns `nodes` and `connections`. Positions are pixels from the top
  left of the `width` × `height` plane. A node is 192 pixels wide unless it sets `width`.
  List nodes in working order because Tab and the step list follow it.
- **Rules** — Return a short reason from `connectionError` to reject a connection. The second
  argument contains the connections that would remain. `createsLoop` finds circular paths.
  Repeated connections are always rejected.
- **Changes** — `onConnectionsChange` receives the full next list and
  `{ added, removed }`. Connecting to an occupied input replaces its connection in one change.
  `onNodeMove` fires once per drag or key press. Both suit one [EditHistory](edit-history.md) step.
- **Content** — Pass fields, sliders or a preview as `content`. Keep their values in the
  application, since changing between canvas and list mounts them again.
- **View** — `view="auto"` shows the list below 704 pixels of container width. Set `canvas` or
  `list` to choose one yourself.

## Connect and move

- Drag from an output to an input or the other way round. Available ports get a ring, others
  are struck through. The bar above the canvas explains a rejected port. A step with a single
  matching port accepts the drop anywhere on it.
- Without dragging, tap or press Enter on one port, then on the other. After choosing the first,
  arrow keys move between available ports. Escape cancels.
- Drag a connected input to another one to move the connection. A drop on empty space changes
  nothing. To select a connection, click its line or activate its input. Then use **Change
  output**, **Change input** or **Remove**. Delete on the input removes it directly.
- Drag a title to move a step by a grid of 8 pixels. Arrow keys on the title do the same, with
  Shift for 40. Activating the title shows move buttons for touch. Steps stay on the canvas.
- A status region announces choices, connections and positions. Port names include the step
  and what they are connected to.

Translate `label` and `labels`, including the functions that build sentences. `labels.canvas`
goes to the canvas controls. Adjust `--s2g-zoomable-canvas-height`, `--s2g-node-background` and
`--s2g-node-wire`. Selected and available parts follow `--s2g-accent`. Native attributes and
the ref target the outer container.
