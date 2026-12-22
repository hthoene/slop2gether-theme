# SlideNavigator

Show the order of a presentation and pick one slide to edit. Use [Filmstrip](filmstrip.md)
for photos and [ReorderableList](reorderable-list.md) for sortable text rows with fixed slots.

## HTML

Load `base.css` and `components/slide-navigator.css`. Label each button with its position and
title. Render a noninteractive preview inside the second span. Keep the current button in
the tab sequence and update `aria-current`, `tabindex` and the editor on selection.
Use the arrow keys to select neighbors and Home and End for the first and last slides.
Keep focus on the destination and reveal it inside the scroller.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-slide-navigator" role="group" aria-label="Workshop slides">
    <div data-slides>
      <button type="button" value="orbit" aria-label="1. Scale" aria-current="true">
        <span>1</span>
        <span aria-hidden="true"><img src="orbit.jpg" alt="" /></span>
      </button>
      <button type="button" value="print" aria-label="2. Traces" tabindex="-1">
        <span>2</span>
        <span aria-hidden="true"><img src="print.jpg" alt="" /></span>
      </button>
    </div>
    <div data-moves>
      <button
        type="button"
        class="s2g-button s2g-icon-button"
        aria-label="Move slide earlier"
        aria-disabled="true"
      >
        <span aria-hidden="true">↑</span>
      </button>
      <button type="button" class="s2g-button s2g-icon-button" aria-label="Move slide later">
        <span aria-hidden="true">↓</span>
      </button>
      <span role="status" aria-atomic="true">1 / 2</span>
    </div>
  </div>
</div>
```

For editing, wire the move buttons and Alt plus an arrow on the thumbnail to move by
one position. Guard unavailable moves, update numbering and announce the new position.
Keep focus on the invoking control. Omit `data-moves` for selection alone.

## React

```tsx
import { useState } from 'react';
import { SlideNavigator } from '@slop2gether/react/slide-navigator';

export function WorkshopSlides() {
  const [slides, setSlides] = useState([
    { id: 'orbit', title: 'Scale' },
    { id: 'print', title: 'Traces' },
  ]);
  const [id, select] = useState(slides[0].id);
  return (
    <SlideNavigator
      label="Workshop slides"
      items={slides.map(({ id, title }) => ({
        value: id,
        label: title,
        preview: <img src={id + '.jpg'} alt="" />,
      }))}
      value={id}
      onValueChange={select}
      onMove={(value, to) => {
        const next = slides.slice();
        const [slide] = next.splice(
          slides.findIndex((entry) => entry.id === value),
          1,
        );
        next.splice(to, 0, slide);
        setSlides(next);
        select(value);
      }}
    />
  );
}
```

Supply unique stable values. Derive each preview from the same data as the full slide.
Use the [presentation editor](../examples/gallery/presentation-editor.tsx) as an example.
An unknown value displays the first slide. An empty list renders nothing.
The ref and native attributes target the group. Set `aria-disabled` to lock interaction.

With `onMove`, buttons, Alt plus arrows and dropping onto a thumbnail request a move by
value to a zero-based final index. Translate `earlierLabel`, `laterLabel` and item labels.
Keep the buttons available for touch. The column defaults to an 11rem item width and a
26rem track height limit. Adjust `--s2g-slide-width` and `--s2g-slide-height` locally.
For a horizontal strip set `--s2g-slide-direction` to `row` and `--s2g-slide-rotation`
to `-90deg` (or `90deg` for right-to-left text).
