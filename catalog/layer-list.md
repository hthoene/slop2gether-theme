# LayerList

Use for the drawing stack of an editor. Put the frontmost layer first, next to a live preview.
Draw the stack from last to first and skip hidden branches. Load `base.css` and
`components/layer-list.css`. For a flat sequence without layer controls use
[ReorderableList](reorderable-list.md).

## HTML

A single layer needs only its row. Use a named group, ordered lists and native buttons.
This starting point lets the user toggle selection, visibility and protection.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-layer-list" role="group" aria-label="Print layers" id="print-layers">
    <ol role="list">
      <li>
        <div class="s2g-layer-row" data-selected>
          <button type="button" aria-pressed="true" aria-label="Visible · Sun">Visible</button>
          <button type="button" data-layer aria-pressed="true">
            <span aria-hidden="true">
              <svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="coral" /></svg>
            </span>
            <span>Sun</span>
          </button>
          <button type="button" aria-pressed="false" aria-label="Locked · Sun">Lock</button>
        </div>
      </li>
    </ol>
  </div>
</div>
<script>
  document.getElementById('print-layers').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const pressed = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(pressed));
    if (button.hasAttribute('data-layer')) {
      button.closest('.s2g-layer-row').toggleAttribute('data-selected', pressed);
    }
  });
</script>
```

Connect visibility to painting and check locks before edits. For groups put a disclosure button
with `aria-expanded` after the name and a child list after the row in the same list item.
Hide that list when collapsed. Keep each child’s own visibility and lock flags while its parent
overrides them. Use `.s2g-layer-actions` before the outer list for grouping and move buttons.
Guard `aria-disabled` actions in code. Keep focus on the initiating control and announce the
new order in a sibling of the list with `role="status"`. Adjust `--s2g-layer-thumbnail-size`
locally. Use non-interactive previews with distinct text labels.

## React

```tsx
import { useState } from 'react';
import { LayerList, type LayerListState } from '@slop2gether/react/layer-list';

export function PrintLayers() {
  const [stack, setStack] = useState<LayerListState>({
    items: [
      {
        id: 'sun',
        label: 'Sun',
        thumbnail: (
          <svg viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="11" fill="coral" />
          </svg>
        ),
      },
      { id: 'sky', label: 'Sky', thumbnail: <svg style={{ background: 'skyblue' }} /> },
    ],
    selectedIds: ['sun'],
  });

  return <LayerList aria-label="Print layers" {...stack} onChange={setStack} />;
}
```

- Supply globally unique stable string IDs, a label and a thumbnail per leaf. Give groups a
  nonempty `children` array. Use `hidden` and `locked` as independent flags. Accept the new
  items and selected sibling IDs together in `onChange`. Keep artwork keyed by ID in the app.
  The ref and native attributes target the group. Empty stacks render nothing.
- Click or tap a thumbnail or name to select. Use Multi-select or Ctrl/Command-click to toggle
  siblings, Shift-click for a range. Selecting another level starts a fresh selection.
  Group combines at least two siblings at the first selected position in stack order.
  Ungroup restores the children and keeps a hidden group's contents hidden. Collapse selects
  the parent if it would hide the selection. Collapsing never changes the artwork.
- Set `flat` for a short stack with one current layer, such as a sketch. It leaves out
  Multi-select and grouping.
- Use the eye to toggle visibility and the padlock to protect the position. A locked row
  blocks moves across it and changes to its group structure. A locked group protects its
  descendants. Visibility is still available. Enforce locks on canvas edits in the application.
- Drag a name to another sibling or use the up and down buttons. Selected siblings move as
  a block. Tab between buttons and use Enter or Space to activate. On names, use Up, Down,
  Home or End to focus another visible row. Alt+Up or Alt+Down moves the focused layer or
  its selection. A move stops at the stack boundary or a lock.
- Override `labels` for translations including the position announcement. Supply
  `createGroup(members)` returning a fresh `{ id, label }` for project-specific naming.
  See the [interactive print example](../examples/gallery/LayerList.example.tsx).
