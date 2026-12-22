# PathEditor

Draw an outline with the pen and adjust it point by point. The editor lies over your own
drawing and reports finished changes. Colors, layers, history and files stay in the application.
To move or resize whole objects, use [SelectionFrame](selection-frame.md).

## HTML

This static preview shows the marks. The behavior needs React or your own script.

```html
<div data-s2g-theme="daylight">
  <div style="position: relative; width: 200px; height: 120px">
    <svg width="200" height="120" role="img" aria-label="Copper sail">
      <path fill="#b4623a" d="M30 100C60 40 110 20 170 20L150 100Z" />
    </svg>
    <div class="s2g-path-editor" role="group" aria-label="Sail outline">
      <svg aria-hidden="true">
        <path data-halo="" d="M30 100C60 40 110 20 170 20L150 100Z" />
        <path d="M30 100C60 40 110 20 170 20L150 100Z" />
      </svg>
      <button type="button" aria-label="Point 1 of 3" style="left: 30px; top: 100px"></button>
      <button
        type="button"
        aria-label="Point 2 of 3"
        aria-pressed="true"
        style="left: 170px; top: 20px"
      ></button>
      <button type="button" aria-label="Point 3 of 3" style="left: 150px; top: 100px"></button>
    </div>
  </div>
</div>
```

Add `data-smooth` to a smooth point and `data-side="in"` or `data-side="out"` to a curve handle.
Place a `.s2g-path-surface` first inside the editor to receive the pointer. The marks ignore it,
so compare distances to find the closest point.

## React

```tsx
import { useState } from 'react';
import {
  PathEditor,
  PathPointControls,
  formatPath,
  parsePath,
  type VectorPath,
} from '@slop2gether/react/path-editor';

const sail = parsePath('M30 180C60 80 140 30 250 30L220 180Z');

export function SailOutline() {
  const [path, setPath] = useState(sail);
  const [preview, setPreview] = useState<VectorPath | null>(null);
  const [selection, setSelection] = useState<readonly number[]>([]);
  const shared = { path, onChange: setPath, selection, onSelectionChange: setSelection };
  return (
    <>
      <div style={{ position: 'relative', width: 280, height: 210 }}>
        <svg width="280" height="210" role="img" aria-label="Copper sail">
          <path fill="#b4623a" fillRule="evenodd" d={formatPath(preview ?? path)} />
        </svg>
        <PathEditor {...shared} onPreview={setPreview} />
      </div>
      <PathPointControls {...shared} unit="mm" />
    </>
  );
}
```

Give the parent `position: relative` and the size of the drawing in its own units. The editor
fills it and also works in a uniformly scaled parent. Inside [ZoomableCanvas](zoomable-canvas.md)
set `artworkGestures`, so drags reach the points and two fingers still pan and zoom. For any
other scaled parent, set `--s2g-path-editor-zoom` to its factor.

### Path data

A `VectorPath` is a list of outlines with `points` and `closed`. Each point has `x` and `y`,
optional `in` and `out` handle positions and `smooth`. All positions are absolute. Fill the
outlines together with the even-odd rule, so an inner outline cuts a hole.

`parsePath(data)` reads every SVG path command, including relative ones and arcs, and throws a
`SyntaxError` for invalid data. `formatPath(path, digits)` writes absolute data with two decimals
by default. Quadratic curves and arcs become cubic curves.

### Edit points

- **Select** — Click a point. Shift-click adds or removes one. Drag across an empty area to
  select several. Their numbers in `selection` count from zero across all outlines.
- **Move** — Drag a point or handle. Shift keeps to 45° steps. The arrow keys move by `step`,
  with Shift ten times as far. Tab reaches the handles of a single selected point.
- **Shape** — Alt-click switches between corner and smooth, Alt-drag pulls out new handles.
  Alt while dragging a handle turns it alone. **S** and **C** do the same by keyboard.
- **Add and remove** — Click the outline to add a point without changing its shape. Delete
  removes the selected points. An empty path means the last points were removed.
- **Move on** — Page Up, Page Down, Home and End choose another point. Shift keeps the others.

### Draw with the pen

With `mode="pen"`, a click places a corner and a drag a curve. Click the first point to close the
outline. Click the last point to drop its handle and continue with a corner. Backspace takes back
a point. `onFinish` runs when the outline closes or on Escape and receives the path. Start with
an empty path for a new shape or pass an existing one to add an outline to it. By keyboard, the
arrow keys move a crosshair and Enter places a point.

`PathPointControls` accepts the same path, selection and `mode`. It adds exact X and Y fields for
points and handles and buttons for each action, which touch and screen reader users need. Keep it
near the drawing.

### History, snapping and other shapes

- `onChange(path, change)` runs once per finished action, including a whole drag or a held arrow
  key. Record one history step. `change` names the action, such as `move` or `insert`.
- `onPreview(path)` runs during a drag and with `null` afterwards. Draw it without saving.
- `snap(position, { scale, moving })` returns the adjusted position. Divide a screen distance by
  `scale` for the tolerance. `moving` lists points to leave out as targets.
- `onEmptyClick(position)` lets you select another shape under the pointer.
- Touch targets reach 22 pixels around a point at any zoom, a mouse 9. The closest one wins.

Translate both parts with `labels`. Set `--s2g-path-editor-color` and `--s2g-path-editor-halo` for
the line and its contrasting edge. The [vector drawing app](../examples/gallery/vane-canvas.tsx)
combines the editor with layers, snapping and boolean operations.
