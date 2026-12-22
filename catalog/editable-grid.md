# EditableGrid

Use for repeated, short edits across related records. Keep calculated results in read-only
cells next to the inputs. For sorting, row selection and browsing use [DataTable](data-table.md).

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/editable-grid.css`.
The stylesheet includes the table, [TextField](text-field.md) and [IconButton](icon-button.md).
This snapshot shows navigation mode. Supply the interaction below before exposing a grid.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-editable-grid">
    <div class="s2g-table-scroll" role="region" aria-labelledby="stock" tabindex="-1">
      <table
        class="s2g-data-table"
        role="grid"
        aria-multiselectable="true"
        data-sticky-row-headers
        aria-describedby="hint"
      >
        <caption id="stock">
          Cart parts
        </caption>
        <thead>
          <tr>
            <th scope="col">Material</th>
            <th scope="col" data-numeric>Count</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" aria-selected="true" aria-readonly="true" data-current tabindex="0">
              <span>Casters</span>
            </th>
            <td data-numeric aria-selected="false" aria-readonly="false" tabindex="-1">
              <span>4</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div>
      <span id="hint" role="status">Tap again or press Enter to edit.</span>
      <div>
        <button type="button" class="s2g-button" aria-pressed="false">Extend</button>
        <button type="button" class="s2g-button">Copy</button>
        <button type="button" class="s2g-button">Paste</button>
        <button type="button" class="s2g-button" disabled>Fill down</button>
      </div>
    </div>
  </div>
</div>
```

- Give only the current body cell a tab stop. Move focus with arrows, reversing horizontal
  steps in RTL. Home and End reach row edges. Add Ctrl or Command for the first or last cell.
  Scroll the destination into view. Tab leaves navigation mode for the next page control.
- Click or tap to select. Drag, Shift-click or hold Shift while navigating to extend from
  the first cell. On touch, select a cell, press Extend, then tap the opposite corner.
  Allow scrolling between taps. Mark the rectangle with `aria-selected` and the focused
  end with `data-current`. Escape returns to one cell.
- On a second tap, Enter or F2 in a writable cell, hide its span with `aria-hidden="true"`,
  set the cell to `tabindex="-1"` and append a focused text input with class `s2g-text-field`.
  Label it with column and row, describe it with the hint ID and select its value. Typing
  a printable character starts a replacement draft. Keep cursor keys native during editing.
- Place cancel and apply icon buttons after the hint. Escape cancels. Apply or F2 commits
  and restores cell focus. Enter commits and steps down, Tab commits and steps across,
  wrapping at row edges. Shift reverses these steps. Clicking another cell commits first.
  Clicking outside the grid leaves the draft open.
- On failure keep the raw text, mark the editor invalid and turn the hint into an alert
  explaining how to correct it. Allow Tab out of an invalid field. Commit only valid changes.

## Clipboard

- Handle native copy and paste events in navigation mode only. Also offer explicit Copy
  and Paste buttons for touch. Use the Clipboard API only on activation and report denied
  access. Keep the editor's text selection, shortcuts and clipboard behavior native.
- Copy raw values in row order, separated by tabs and newlines, without headers. Quote
  fields containing tabs, newlines or quotes and double embedded quotes. Keep numeric
  values in the same units as their formatted labels, including calculated cells.
- Paste once from the first row and first column of the selection in table order. The
  incoming rectangle determines the size. Ignore one final line break. Reject uneven rows,
  overflow, read-only cells and invalid entries before committing any change. Mark each
  affected cell with `aria-invalid` and describe the row, column and reason in the alert.
  On success select the pasted block.
- In the gallery, select Qty and Each across two materials. Copy, select Qty on another
  row and paste. Try pasting the same block starting at Each to see how Cost is protected.

## Fill down

Enable Fill down for selections spanning at least two rows. With focus in the grid, use
Ctrl+D or Command+D. Repeat each top cell's raw value down its own column, even when the
selection started at the bottom. Validate every destination as for paste, leaving the
source row alone. Keep the rectangle selected on success or failure.

In the workshop workbook, select Qty and Each across three materials. Fill down, compare
the costs and selection summary, then use Undo fill or Ctrl+Z (Command+Z on Mac). Include
Cost in the selection to see a blocked fill. Keep these shortcuts native in the editor.

## React

```tsx
import { useState } from 'react';
import { EditableGrid } from '@slop2gether/react/editable-grid';

function Parts() {
  const [name, setName] = useState('Casters');
  const [count, setCount] = useState(4);
  return (
    <EditableGrid
      caption="Cart parts"
      columns={[
        { id: 'item', label: 'Material' },
        { id: 'count', label: 'Count', numeric: true },
      ]}
      rows={[
        {
          id: 'wheels',
          cells: {
            item: { value: name, onCommit: setName },
            count: {
              type: 'number',
              value: count,
              validate: (n) =>
                Number.isInteger(n) && n > 0 ? undefined : 'Enter a positive integer.',
              onCommit: setCount,
            },
          },
        },
      ]}
    />
  );
}
```

Provide stable unique IDs for rows and columns. Include every column in each row's `cells`.
Use the first column as a sticky row label. Set `numeric` for end alignment. Supply a string
or a finite decimal number (with `type: 'number'`) as `value` and optional formatted text as `display`. Omit `onCommit`
for read-only cells. Update controlled values and recompute totals in the application.
Keep validators pure. After validation, each changed cell gets one synchronous `onCommit`
call in row order. Use functional state updates when cells share state so updates accumulate.
The grid cannot roll back external side effects or failed writes.

Numeric editors accept a point or comma as decimal separator without grouping. Use
`validate(value, draft)` to check ranges or precision and return an error message or
`undefined`. Use `labels` to translate `navigate`, `edit`, `apply`, `cancel`, `number`,
`extend`, `corner`, `selected`, `copy`, `paste`, `copied`, `pasted`, `rejected`, `readOnly`,
`outside`, `shape`, `denied`, `fillDown`, `filled`, `fillRejected`, `undoFill` and `undone`.
Native div props and the ref target the outer wrapper.

Use `renderSelection` to show a [SelectionSummary](selection-summary.md) below the controls.
The callback receives the selected columns in grid order, each with its `id`, `label` and
selected raw `values` in row order. It includes a single current cell and read-only values.
It is omitted during editing or when the grid has no cells.

To support Undo fill, use `onFillDown` to save the previous immutable rows from the current
render. It runs once after all changed cells have committed, never on a failed or unchanged
fill. Supply `onUndoFill` while that snapshot can be restored. Clear the snapshot on the
next data change so undo cannot overwrite later edits.
