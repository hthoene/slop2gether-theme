# ReorderableList

Use for an ordered collection whose sequence the user controls, such as newsletter
sections. Load `components/reorderable-list.css` with `base.css`. Keep the DOM, numbers and
saved order in sync. Give each list a name and each entry a distinct label.

## HTML

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-reorderable-list" role="list" aria-label="Newsletter sections" id="sections">
    <li>
      <span>1</span>
      <span>Studio news</span>
      <div>
        <button
          type="button"
          data-move="top"
          aria-label="Move Studio news to the top"
          aria-disabled="true"
        >
          ⤒
        </button>
        <button type="button" data-move="up" aria-label="Move Studio news up" aria-disabled="true">
          ↑
        </button>
        <button type="button" data-move="down" aria-label="Move Studio news down">↓</button>
        <button type="button" data-move="bottom" aria-label="Move Studio news to the bottom">
          ⤓
        </button>
      </div>
    </li>
    <li>
      <span>2</span>
      <span>Workshops</span>
      <div>
        <button type="button" data-move="top" aria-label="Move Workshops to the top">⤒</button>
        <button type="button" data-move="up" aria-label="Move Workshops up">↑</button>
        <button type="button" data-move="down" aria-label="Move Workshops down">↓</button>
        <button type="button" data-move="bottom" aria-label="Move Workshops to the bottom">
          ⤓
        </button>
      </div>
    </li>
    <li>
      <span>3</span>
      <span>Artist interview</span>
      <div>
        <button type="button" data-move="top" aria-label="Move Artist interview to the top">
          ⤒
        </button>
        <button type="button" data-move="up" aria-label="Move Artist interview up">↑</button>
        <button
          type="button"
          data-move="down"
          aria-label="Move Artist interview down"
          aria-disabled="true"
        >
          ↓
        </button>
        <button
          type="button"
          data-move="bottom"
          aria-label="Move Artist interview to the bottom"
          aria-disabled="true"
        >
          ⤓
        </button>
      </div>
    </li>
  </ol>
  <span class="s2g-reorderable-list-status" role="status" aria-atomic="true"></span>
</div>
<script>
  const list = document.getElementById('sections');
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const row = button.closest('li');
    const move = button.dataset.move;
    if (move === 'top') list.prepend(row);
    if (move === 'up') row.previousElementSibling.before(row);
    if (move === 'down') row.nextElementSibling.after(row);
    if (move === 'bottom') list.append(row);
    const rows = [...list.children];
    rows.forEach((entry, index) => {
      entry.firstElementChild.textContent = index + 1;
      for (const control of entry.querySelectorAll('button')) {
        const earlier = ['top', 'up'].includes(control.dataset.move);
        control.setAttribute(
          'aria-disabled',
          String(earlier ? index === 0 : index === rows.length - 1),
        );
      }
    });
    button.focus();
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const label = row.children[1].textContent;
    list.nextElementSibling.textContent = `${label} moved to position ${rows.indexOf(row) + 1} of ${rows.length}.`;
  });
</script>
```

- Tab or Shift+Tab between controls. Press Enter or Space, or tap an arrow. Plain arrows move one
  place. Arrows with a bar move straight to the top or bottom. Omit the `top` and `bottom` buttons
  for stepwise moves only. Keep focus on the same action and announce the new position.
- Mark unavailable directions with `aria-disabled="true"` and guard activation in code so the
  button stays focusable at the boundary. For one entry, disable all actions. Omit empty lists.
- The focused row highlights its position. Buttons move below the label when the list is narrower
  than 18em with two buttons or 26em with four. Adjust
  `--s2g-reorderable-list-gap` and `--s2g-reorderable-list-radius` locally.

To reserve a position, use `<li data-fixed><span>2</span><span>Workshops</span><span>Fixed position</span></li>`.
Keep the status visible and readable by screen readers. Omit the controls and grip for this row.
In the move handler, reorder only movable entries and fill their original slots in the new order.
Skip fixed rows when finding drag targets. Top and bottom buttons use the first and last
movable positions. Number and announce positions in the full list.

To lock the order, set `aria-disabled="true"` on the list and all move buttons. Cancel any active
drag and guard both pointer and keyboard moves. Keep the buttons focusable.

For pointer dragging, add an `aria-hidden="true"` SVG with class `.s2g-reorderable-list-grip`
before the buttons in each movable group. Keep the buttons as the keyboard and single-tap alternative.
Capture the primary pointer on the grip only so the rest of the row still scrolls. Mark the source `li` with
`data-dragging` and the target `li` with `data-drop="before"` or `data-drop="after"`. Clear both
on release, Escape, pointer cancellation or lost capture. Only commit and announce a changed
position on release inside the list.

## React

```tsx
import { useState } from 'react';
import { ReorderableList, type ReorderableListItem } from '@slop2gether/react/reorderable-list';

export function SectionOrder() {
  const [sections, setSections] = useState<ReorderableListItem[]>([
    { id: 'news', label: 'Studio news' },
    { id: 'events', label: 'Workshops', fixed: true },
    { id: 'interview', label: 'Artist interview' },
  ]);

  return (
    <ReorderableList
      aria-label="Newsletter sections"
      items={sections}
      onReorder={setSections}
      showBoundaryButtons
    />
  );
}
```

Use `renderLabel(item, index)` to place custom inline content or actions inside the label span.
Keep a plain text `label` for move controls and announcements. The index is zero-based.

Set `fixed: true` to keep an item at its current index. The row shows “Fixed position” instead of
move controls. Set `fixedLabel` on the list to translate that text. In this example, moving Studio
news down takes it from position 1 to 3 while Workshops stays at 2.

By default each movable row has up and down buttons. Set `showBoundaryButtons` to add direct moves
to the top and bottom. Localize those buttons with `boundaryLabel(item, boundary)` (`top` or
`bottom`).

Set `variant="plain"` for a navigation list or outline. Rows lose their frame, and buttons inside
`renderLabel` keep their own styles. Set `showMoveButtons={false}` to leave only the grip. Then
offer the same moves in each row, for example in an [ActionMenu](action-menu.md), since dragging
needs an alternative for keyboards and single taps. The [writing app](../examples/gallery/writing-app.tsx)
shows both.

With any button in a row focused, press Alt+ArrowUp or Alt+ArrowDown to move to the next free
position in that direction. Focus stays on the same button, even when its own action becomes
unavailable. The shortcut in the opposite direction still works.

Set `aria-disabled="true"` on `ReorderableList` to block all moves and cancel an active drag.
Buttons stay focusable. Unlocking restores the available directions for each row.

React adds a six-dot grip when there are at least two movable entries. Drag it past another movable row’s
midpoint and release at the highlighted position. Hold near the visible top or bottom edge to
scroll the list, its scrollable container or the page. The insertion marker updates while the
pointer stays still. Move away from the edge to stop scrolling. Escape or releasing outside
the visible list cancels the move. Dragging, buttons and shortcuts use the same `onReorder`
and `moveMessage` callbacks.

Use a unique, stable string `id` for each entry. Apply the new array from `onReorder` immediately
and persist the sequence of IDs in the application. The original array is unchanged. Localize
step buttons with `moveLabel(item, direction)` (`up` or `down`) and announcements with
`moveMessage(item, position, total)` (one-based position). Native props and the forwarded ref
target the ordered list. An empty array renders nothing.
