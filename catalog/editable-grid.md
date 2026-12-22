# EditableGrid

Use for repeated, short edits across related records. Keep calculated results in read-only
cells next to the inputs. For sorting, selection and browsing use [DataTable](data-table.md).

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/editable-grid.css`.
The stylesheet includes the table, [TextField](text-field.md) and [IconButton](icon-button.md).
This snapshot shows navigation mode. Supply the interaction below before exposing a grid.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-editable-grid">
    <div class="s2g-table-scroll" role="region" aria-labelledby="stock" tabindex="-1">
      <table class="s2g-data-table" role="grid" data-sticky-row-headers aria-describedby="hint">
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
            <th scope="row" aria-readonly="true" tabindex="0"><span>Casters</span></th>
            <td data-numeric aria-readonly="false" tabindex="-1"><span>4</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    <div><span id="hint" role="status">Select a count or press Enter to edit.</span></div>
  </div>
</div>
```

- Give only the current body cell a tab stop. Move focus with arrows, reversing horizontal
  steps in RTL. Home and End reach row edges. Add Ctrl or Command for the first or last cell.
  Scroll the destination into view. Tab leaves navigation mode for the next page control.
- On click, tap, Enter or F2 in a writable cell, hide its span with `aria-hidden="true"`,
  set the cell to `tabindex="-1"` and append a focused text input with class `s2g-text-field`.
  Label it with column and row, describe it with the hint ID and select its value. Typing
  a printable character starts a replacement draft. Keep cursor keys native during editing.
- Place cancel and apply icon buttons after the hint. Escape cancels. Apply or F2 commits
  and restores cell focus. Enter commits and steps down, Tab commits and steps across,
  wrapping at row edges. Shift reverses these steps. Clicking another cell commits first.
  Clicking outside the grid leaves the draft open.
- On failure keep the raw text, mark the editor invalid and turn the hint into an alert
  explaining how to correct it. Allow Tab out of an invalid field. Commit only valid changes.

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

Numeric editors accept a point or comma as decimal separator without grouping. Use
`validate(value, draft)` to check ranges or precision and return an error message or
`undefined`. Translate `navigate`, `edit`, `apply`, `cancel` and `number` with `labels`.
Native div props and the ref target the outer wrapper.
