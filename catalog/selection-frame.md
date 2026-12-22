# SelectionFrame

Place a proportional resize frame over a positioned selection. Pair it with linked width and
height inputs for keyboard, touch and precise edits. Optionally rotate around the center. Keep the opposite corner fixed during a
drag and the top left fixed when entering a dimension.

## HTML

Load the theme base and `@slop2gether/theme/components/selection-frame.css`.

```html
<div data-s2g-theme="daylight">
  <div style="position: relative; height: 160px">
    <div
      style="position: absolute; left: 40px; top: 32px; width: 120px; height: 80px; background: navy"
    ></div>
    <div class="s2g-selection-frame" style="left: 40px; top: 32px; width: 120px; height: 80px">
      <span data-corner="nw" tabindex="-1"></span>
      <span data-corner="ne" tabindex="-1"></span>
      <span data-corner="se" tabindex="-1"></span>
      <span data-corner="sw" tabindex="-1"></span>
    </div>
  </div>
  <div class="s2g-selection-size" role="group" aria-label="Linked dimensions">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M10 7H7a5 5 0 0 0 0 10h3m4 0h3a5 5 0 0 0 0-10h-3M7 12h10" />
    </svg>
    <label
      >Width (px)<input
        class="s2g-text-field"
        type="number"
        step="any"
        min="3"
        value="120"
        required
    /></label>
    <label
      >Height (px)<input
        class="s2g-text-field"
        type="number"
        step="any"
        min="2"
        value="80"
        required
    /></label>
  </div>
</div>
```

Capture the primary pointer on the corner, focus it and project movement onto the original
diagonal. Divide by the display scale and clamp the resulting width to a positive range.
Preview changes until release. Cancel on Escape, pointer cancellation or lost capture. Apply
valid field edits on Enter or blur. Remove handles and disable inputs for locked selections.

For rotation, add the following handle inside the frame. Add `data-rotation="true"` to
the group and a third number field labeled “Angle (°)”.

```html
<span data-rotate="top" tabindex="-1">
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M19 11a7 7 0 1 0-2 6M19 5v6h-6" />
  </svg>
</span>
```

Apply the same CSS `rotate` to the frame and object. Measure the pointer angle around the
screen center of the frame with `atan2`, adding the change to the starting angle. Keep the
rotation handle on the same side during a gesture.

## React

```tsx
import { useState } from 'react';
import {
  SelectionFrame,
  SelectionSize,
  type SelectionBox,
} from '@slop2gether/react/selection-frame';

export function PrintSize() {
  const [box, setBox] = useState<SelectionBox>({ x: 40, y: 52, width: 120, height: 80, angle: 0 });
  const [preview, setPreview] = useState<SelectionBox | null>(null);
  const bounds = preview ?? box;
  const size = { bounds, minWidth: 30, maxWidth: 180, onChange: setBox };
  return (
    <>
      <div style={{ position: 'relative', height: 180, overflow: 'clip' }}>
        <div
          style={{
            position: 'absolute',
            left: bounds.x,
            top: bounds.y,
            width: bounds.width,
            height: bounds.height,
            rotate: `${bounds.angle}deg`,
            background: 'navy',
          }}
        />
        <SelectionFrame {...size} onPreview={setPreview} />
      </div>
      <SelectionSize {...size} />
    </>
  );
}
```

Set `bounds.angle` in clockwise degrees to enable the handle and angle field. Omit it for
resize only. Use `rotationSide="bottom"` on the frame if there is little room above.
Keep `x` and `y` at the unrotated top left. Rotate around the center in document coordinates.

Use positive document dimensions. Both components accept `disabled`, `minWidth` (default 1)
and `maxWidth` (unlimited by default). Set `SelectionSize` labels with `labels.width`,
`labels.height`, `labels.angle` and `labels.group`. The inputs display up to two decimals.

Render `onPreview` bounds without changing the saved geometry. A null preview clears the
temporary state. Record one history entry per `onChange`. For multiple objects, scale each size
and center offset from the original selection center by the width ratio. Rotate each offset
by the change in angle and add the new center. Apply the same angle change to each object.
See the [poster editor](../examples/gallery/poster-geometry.ts).

Set `--s2g-selection-frame-color` for the outline and `--s2g-selection-frame-zoom` to match
a uniformly scaled parent. [ZoomableCanvas](zoomable-canvas.md) supplies its scale automatically.
