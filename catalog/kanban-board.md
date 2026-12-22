# KanbanBoard

Use a board when work moves through named stages and the order in each stage matters.
Use [ReorderableList](reorderable-list.md) for a single queue or [GanttChart](gantt-chart.md)
to plan dates and dependencies. See the [print desk](../examples/gallery/KanbanBoard.example.tsx)
for a reversible move between stages.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/kanban-board.css`.
The stylesheet includes [ActionMenu](action-menu.md). This example shows the structure
for a single card and an empty destination. Connect the button to your move handler.

```html
<div data-s2g-theme="keynote">
  <section class="s2g-kanban-board" aria-label="Cover production">
    <section aria-label="Proofs">
      <header><strong>Proofs</strong><span>1</span></header>
      <ol role="list" aria-label="Proofs">
        <li>
          <svg
            class="s2g-kanban-grip"
            aria-hidden="true"
            viewBox="0 0 16 16"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
          >
            <path d="M5 3h0 M11 3h0 M5 8h0 M11 8h0 M5 13h0 M11 13h0" />
          </svg>
          <div>
            <strong>Check the crop</strong>
            <div>Front cover</div>
          </div>
          <button class="s2g-button" type="button" aria-label="Approve front cover crop">
            Approve
          </button>
        </li>
      </ol>
    </section>
    <section aria-label="Approved">
      <header><strong>Approved</strong><span>0</span></header>
      <ol role="list" aria-label="Approved"></ol>
      <p>No cards</p>
    </section>
    <span role="status" aria-atomic="true"></span>
  </section>
</div>
```

- Keep the columns in workflow order. The grid wraps into a vertical stack as space runs out.
  Adjust the preferred minimum width with `--s2g-kanban-column-width` and column spacing
  with `--s2g-kanban-gap`.
- Bind pointer capture to the grip alone. Set `data-dragging` on the source row and
  `data-drop="before"` or `data-drop="after"` on the adjacent row. For an empty column,
  mark its paragraph with `data-drop`. Clear the markers on release or cancellation.
- Offer every move without dragging. Use a menu for multiple destinations and ordering.
  Keep DOM order and counts current, focus the moved card’s control and announce its new
  column and position. Only show the empty paragraph while a column has no cards.

## React

```tsx
import { useState } from 'react';
import { KanbanBoard, type KanbanColumn } from '@slop2gether/react/kanban-board';

export function Covers() {
  const [columns, setColumns] = useState<KanbanColumn[]>([
    {
      id: 'proofs',
      title: 'Proofs',
      cards: [
        { id: 'crop', title: 'Check the crop', detail: 'Front cover' },
        { id: 'spine', title: 'Measure spine width' },
      ],
    },
    { id: 'approved', title: 'Approved', cards: [] },
  ]);
  return <KanbanBoard aria-label="Cover production" columns={columns} onMove={setColumns} />;
}
```

- Use stable column IDs and unique card IDs across the board. A `KanbanCard` has an `id`,
  a `title` and optional `detail` content. Keep editable state in the app keyed by card ID.
  Apply the ordered columns from `onMove(nextColumns, movedCard)` immediately. The app owns
  persistence and undo. Set `aria-disabled="true"` to prevent moves.
- Drag the grip to an insertion line or an empty column. Escape, losing pointer capture
  or releasing outside the board cancels. Dragging near a scroll edge scrolls vertically.
- Tab to a card’s menu. Open with Enter or Space, navigate with the arrow keys and press
  Enter to move up, down or to the end of another column. Use Escape to dismiss.
  The menu also works by tap. Focus follows the card after a move.
- Override any of `labels.empty`, `up`, `down`, `menu(card)`, `destination(column)` and
  `moved(card, column, position)` for translations. The announced position starts at one.
