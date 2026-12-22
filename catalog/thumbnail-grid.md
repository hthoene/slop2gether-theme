# ThumbnailGrid

Select pictures the way a desktop file window or a photo library does. Headings split a long
series into groups, for example by scene. The keyboard moves across all of them. Use
[MediaBrowser](media-browser.md) for a searchable list with checkboxes and
[Filmstrip](filmstrip.md) to choose just one photo.

## HTML

Load `base.css` and `components/thumbnail-grid.css`. Each group is a named listbox. One
thumbnail in the whole grid has `tabindex="0"` and `aria-current="true"`.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-thumbnail-grid" role="group" aria-label="Harbour prints">
    <section>
      <header><h3 id="dusk">Dusk</h3></header>
      <div role="listbox" aria-multiselectable="true" aria-labelledby="dusk">
        <div
          role="option"
          aria-label="Pier.jpg, picked"
          aria-selected="true"
          aria-current="true"
          tabindex="0"
        >
          <span class="s2g-thumbnail-preview"><img src="/pier.jpg" alt="" /></span>
          <span class="s2g-thumbnail-caption"><bdi>Pier.jpg</bdi><span>Picked</span></span>
          <span class="s2g-thumbnail-check" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
        </div>
      </div>
    </section>
  </div>
</div>
```

Handle clicks and keys in the application as listed below, or use React.

## React

```tsx
import { useState } from 'react';
import { ThumbnailGrid } from '@slop2gether/react/thumbnail-grid';

const groups = [
  {
    id: 'dusk',
    label: 'Dusk',
    items: [
      { id: 'pier', label: 'Pier.jpg', preview: <img src="/pier.jpg" alt="" />, caption: 'Pier' },
      {
        id: 'crane',
        label: 'Crane.jpg',
        preview: <img src="/crane.jpg" alt="" />,
        caption: 'Crane',
      },
    ],
  },
];

export function HarbourPrints({ open }: { open: (id: string) => void }) {
  const [selection, select] = useState({ ids: ['pier'], current: 'pier' });
  return (
    <ThumbnailGrid
      aria-label="Harbour prints"
      groups={groups}
      selectedIds={selection.ids}
      currentId={selection.current}
      onSelectionChange={(ids, current) => select({ ids, current })}
      onOpen={open}
    />
  );
}
```

- **Items** — Give each item an `id` that is unique across all groups. Put every visible state in
  `label`, such as a rating, because previews and captions are not read separately. Keep both
  non-interactive. Set `muted` to fade a rejected or hidden picture. Put buttons for a whole group in
  the group's `actions`. Set `hideLabel` for a single group that needs no heading.
- **Selection** — The application stores the selected IDs and the current item. The current item has
  the solid border and can lie outside the selection. When it changes from outside, the grid
  scrolls to it and keeps keyboard focus on it. Remove IDs of deleted items yourself.

## Behavior

- **Mouse** — Click selects one, Ctrl or Command and click adds or removes one, Shift and click
  selects a range. The check in the corner adds or removes one without a modifier key. A double
  click calls `onOpen`.
- **Touch** — The checks stay visible. Tap one to build a selection. A tap on the picture calls
  `onOpen`, or selects it if there is nothing to open.
- **Keyboard** — Arrow keys, Home and End move and select. With Shift they extend the range, with Ctrl
  they move without selecting. Space adds or removes the current item, Enter opens it. Ctrl+A selects
  all and Escape reduces the selection to the current item. Combine actions on the selection with
  [SelectionActions](selection-actions.md).
- **Layout** — The grid scrolls in the height you give it. Set `wrapGroups` to place short groups side
  by side. Set `orientation="horizontal"` for one
  scrolling row below an editor. `--s2g-thumbnail-size` sets the preferred width (11rem, or 6.5rem in
  a row), `--s2g-thumbnail-ratio` the preview shape (`3 / 2`) and `--s2g-thumbnail-grid-background`
  the color behind sticky headings (`--s2g-page`).

See the [photo series editor](../examples/gallery/tideline-library.tsx) for a grid and a filmstrip
that share one selection.
