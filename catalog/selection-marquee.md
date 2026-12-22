# SelectionMarquee

Drag around whole objects to replace a selection. Use a [LayerList](layer-list.md) or
checkboxes as a keyboard and single-tap alternative. Keep the same selection in both views.

## HTML

Load the theme base and `@slop2gether/theme/components/selection-marquee.css`.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-selection-marquee" tabindex="-1" style="width: 200px; height: 100px">
    <svg viewBox="0 0 200 100" role="img" aria-label="Two registration marks">
      <circle cx="50" cy="50" r="12" />
      <circle cx="150" cy="50" r="12" />
    </svg>
    <span
      aria-hidden="true"
      data-marquee
      style="left: 20px; top: 20px; width: 160px; height: 60px"
    ></span>
  </div>
  <label><input type="checkbox" checked /> Left mark</label>
  <label><input type="checkbox" checked /> Right mark</label>
</div>
```

Show the span only while dragging. On primary pointer down, focus the surface and capture
the pointer. Convert both endpoints to fractions of its client rectangle. Position the span
at the smaller coordinates and size it by the absolute differences. Preview fully contained
objects. Commit on release and discard on Escape, focus loss or pointer cancellation.

## React

```tsx
import { useState } from 'react';
import { SelectionMarquee } from '@slop2gether/react/selection-marquee';

const marks = [
  { id: 'Left', x: 38, y: 38, width: 24, height: 24 },
  { id: 'Right', x: 138, y: 38, width: 24, height: 24 },
];

export function RegistrationMarks() {
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<string[] | null>(null);
  const active = preview ?? selected;
  return (
    <>
      <SelectionMarquee
        width={200}
        height={100}
        items={marks}
        onPreview={setPreview}
        onChange={setSelected}
      >
        <svg viewBox="0 0 200 100" style={{ display: 'block', width: '100%' }}>
          {marks.map(({ id, x }) => (
            <circle
              key={id}
              cx={x + 12}
              cy="50"
              r="12"
              fill="currentColor"
              opacity={active.includes(id) ? 1 : 0.4}
            />
          ))}
        </svg>
      </SelectionMarquee>
      {marks.map(({ id }) => (
        <label key={id}>
          <input
            type="checkbox"
            checked={active.includes(id)}
            onChange={() =>
              setSelected(
                selected.includes(id) ? selected.filter((key) => key !== id) : [...selected, id],
              )
            }
          />
          {id} mark
        </label>
      ))}
    </>
  );
}
```

Supply positive document dimensions and a surface filled edge to edge by the artwork.
Use axis-aligned bounds after rotation. Pass one item per selectable group, excluding hidden
and locked targets. Stop pointer down propagation on objects with their own drag behavior.
Set `disabled` to let a pan tool handle the surface.

Keep the committed selection until `onChange`. A null preview restores it. Returning within
three screen pixels of the start on either axis cancels. An empty rectangle clears the selection.
Set `--s2g-selection-marquee-color` for the edge and tint and `--s2g-selection-marquee-zoom`
for a scaled parent. [ZoomableCanvas](zoomable-canvas.md) supplies its scale automatically.
See the [poster editor](../examples/gallery/poster-canvas.tsx) for combined use with
[SelectionFrame](selection-frame.md).
