# DockablePanels

Keep the document in view while people arrange independent tools around it. Each occupied
edge has one tab group. Place tools that people compare on separate edges. For a fixed pair
of views with an adjustable split, use [ResizablePanels](resizable-panels.md).

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-dockable-panels">
    <div class="s2g-dock-controls">
      <strong>Print proof</strong>
      <button type="button" class="s2g-button" aria-pressed="true" aria-controls="notes">
        Notes
      </button>
      <button type="button" class="s2g-button">Reset layout</button>
    </div>
    <div class="s2g-dock-layout">
      <div class="s2g-dock-workspace">North Point · Impression 3 / 25</div>
      <div class="s2g-tabs" data-dock="right">
        <div role="tablist" aria-label="Right">
          <button
            type="button"
            draggable="true"
            role="tab"
            id="notes-tab"
            aria-controls="notes"
            aria-selected="true"
          >
            Notes
          </button>
        </div>
        <div class="s2g-action-menu">
          <button
            type="button"
            class="s2g-button"
            aria-haspopup="menu"
            aria-expanded="false"
            aria-controls="arrange"
            popovertarget="arrange"
          >
            Arrange
          </button>
          <div id="arrange" role="menu" aria-label="Arrange Notes" popover="auto">
            <button type="button" role="menuitem" tabindex="-1">Move left</button>
            <button type="button" role="menuitem" tabindex="-1">Move to bottom</button>
            <button type="button" role="menuitem" tabindex="-1">Hide Notes</button>
          </div>
        </div>
      </div>
      <div role="tabpanel" data-dock="right" id="notes" aria-labelledby="notes-tab" tabindex="0">
        Check the red reflection before printing.
      </div>
    </div>
  </div>
</div>
```

With CSS alone, implement the actions in your application. Keep each panel as a direct child
of the layout and give it the same `data-dock` as its tab list's wrapper. When moving a panel,
reuse its content, activate its tab at the destination and remove any empty header. For a drag,
show a temporary `.s2g-dock-targets` inside the layout with three child divs in left, right,
bottom order. Mark the current target with `data-over="true"`. Cancel on Escape or an outside drop.

Follow [Tabs](tabs.md) for tab selection, IDs and focus, and [ActionMenu](action-menu.md) for
menu placement, focus and dismissal. Set `hidden` on inactive panels and remove hidden tools
from the tab list. Keep the visibility controls available even when all panels are hidden.
Update `aria-pressed` on individual toggles or use a menu with checkable items for longer lists.

## React

```tsx
import { DockablePanels } from '@slop2gether/react/dockable-panels';

export function PrintProof() {
  return (
    <DockablePanels
      title="Print proof"
      panels={[
        { id: 'ink', label: 'Ink', position: 'left', content: 'Vermilion on Prussian blue' },
        { id: 'size', label: 'Size', position: 'right', content: '300 × 200 mm' },
        { id: 'paper', label: 'Paper', position: 'right', content: 'Natural white rag' },
        {
          id: 'notes',
          label: 'Notes',
          position: 'bottom',
          content: <input className="s2g-text-field" aria-label="Proof notes" />,
        },
      ]}
    >
      North Point · Impression 3 / 25
    </DockablePanels>
  );
}
```

Give panels stable unique IDs. Array order sets tab order and the first visible selection per
edge. Use `hidden: true` to start a tool closed. Reset layout restores the positions, visibility
and selection defined by the array. Moving, hiding and resetting retain mounted content and edits.
The arrangement lasts until unmount. Use `labels` to translate `panels`, `reset`, `position`,
`left`, `right`, `bottom` and the `actions(name)` and `hide(name)` functions.

- Select a tab by clicking, tapping or pressing Left, Right, Home or End in its list.
- Drag a tab to an edge or open the active tab's arrow menu with Enter, Space or Down.
  Choose a position with Up or Down and Enter to focus the moved tab. Escape cancels.
- Hide the active panel from the same menu. Focus moves to the remaining tab or the Panels
  button. Use Panels to toggle several tools and Escape to return to the button.

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/dockable-panels.css`.
Also load `@slop2gether/theme/components/text-field.css` for the sample input. Adjust
`--s2g-dock-width` (15rem, capped at 30% per side) and `--s2g-dock-inset` (space 4) locally.
Below 48rem of container width the document comes first, followed by left, right and bottom
groups. Widening the workspace restores the side columns.
