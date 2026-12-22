# PivotTable

Use a pivot table to compare counts or sums across two categories. Use a
[DataTable](data-table.md) for individual records. Keep one unit throughout the matrix
and include it in the caption. Count each record once or add its numeric amount once.
Show zero for unused combinations. Resolve missing data before grouping.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-pivot-table">
    <div class="s2g-pivot-controls">
      <div class="s2g-form-field">
        <label for="rows">Rows</label>
        <select id="rows" class="s2g-select">
          <option>Paper</option>
          <option>Ink</option>
        </select>
      </div>
      <div class="s2g-form-field">
        <label for="columns">Columns</label>
        <select id="columns" class="s2g-select">
          <option>Paper</option>
          <option selected>Ink</option>
        </select>
      </div>
      <fieldset class="s2g-form-group">
        <legend>Values</legend>
        <div class="s2g-segmented-control" role="radiogroup" aria-label="Values">
          <label><input type="radio" name="measure" value="jobs" checked />Jobs</label>
          <label><input type="radio" name="measure" value="copies" />Copies</label>
        </div>
      </fieldset>
    </div>
    <div class="s2g-table-scroll" role="region" aria-labelledby="runs" tabindex="0">
      <table
        class="s2g-data-table"
        data-sticky-row-headers
        data-sticky-column-headers
        data-sticky-footer
      >
        <caption id="runs">
          Risograph runs · Jobs
        </caption>
        <thead>
          <tr>
            <th scope="col">Paper</th>
            <th scope="col" data-numeric>Blue</th>
            <th scope="col" data-numeric>Red</th>
            <th scope="col" data-numeric>Total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Bond</th>
            <td data-numeric>2</td>
            <td data-numeric>0</td>
            <td data-numeric>2</td>
          </tr>
          <tr>
            <th scope="row">Linen</th>
            <td data-numeric>0</td>
            <td data-numeric>1</td>
            <td data-numeric>1</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td data-numeric>2</td>
            <td data-numeric>1</td>
            <td data-numeric>3</td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</div>
<script type="module">
  import { connectSelect } from '@slop2gether/theme/components/select.mjs';
  import { connectStickyTableSections } from '@slop2gether/theme/components/data-table.mjs';

  document.querySelectorAll('.s2g-pivot-controls select').forEach((field) => connectSelect(field));
  connectStickyTableSections(document.querySelector('.s2g-pivot-table table'));
</script>
```

- In HTML, use unique IDs and a unique radio group name per table. On change, update the
  controls, caption, headers, cells and totals together. Choosing the other axis swaps axes.
- Tab between controls. Open [Select](select.md) with Space, move with arrows and confirm
  with Enter or cancel with Escape. Use arrows to switch the
  [SegmentedControl](segmented-control.md). Focus the table region to scroll with arrows
  or swipe inside it. Keep row and column headers visible for large tables.
- To inspect records, put a `<button type="button" class="s2g-pivot-value">` inside
  each populated numeric cell, including totals. Use the formatted value as its text
  and give it an accessible name with the action, both groups, value and measure.
  Leave empty cells as text. A populated group can still sum to zero.
- Set `--s2g-pivot-gap` to adjust spacing between fields and the table (default
  `--s2g-space-3`). Adjust the scroll region with `--s2g-table-max-height`.

## React

```tsx
import { useState } from 'react';
import { PivotTable } from '@slop2gether/react';

function PressReport() {
  const [value, setValue] = useState({ row: 'paper', column: 'ink', measure: 'jobs' });
  return (
    <PivotTable
      caption="Risograph runs"
      items={[
        { paper: 'Bond', ink: 'Blue', copies: 180 },
        { paper: 'Linen', ink: 'Red', copies: 300 },
        { paper: 'Bond', ink: 'Blue', copies: 100 },
      ]}
      dimensions={[
        { value: 'paper', label: 'Paper', group: (run) => run.paper },
        { value: 'ink', label: 'Ink', group: (run) => run.ink },
      ]}
      measures={[
        { value: 'jobs', label: 'Jobs' },
        { value: 'copies', label: 'Copies', amount: (run) => run.copies },
      ]}
      value={value}
      onValueChange={setValue}
    />
  );
}
```

Pass a controlled `PivotSelection` referencing two distinct dimensions and one measure.
Use unique values in each list. Each dimension's `group` returns the displayed group name.
Equal names merge in order of first appearance. Omit `amount` to count items or return
a finite number to sum. A measure's optional `format` receives the final number for each
cell and total. The selected measure label follows the caption. Translate the controls and
totals with `labels.row`, `column`, `measure` and `total`.

Provide `onCellSelect` to turn populated values and totals into buttons. Click, tap or
press Enter or Space to receive a `PivotCell<T>` with the matching `items` in original
order, numeric `total`, selected `measure` ID and displayed `row` and `column` group names.
A row total has no `column`, a column total has no `row` and both are `undefined` for the
grand total. Group functions must be pure because selection evaluates them again.
Translate “Show details” with `labels.details`. Leave out `onCellSelect` for plain values.

For a short breakdown, open a [Dialog](dialog.md) with the matching records and their
amounts. Keep the table mounted and the selection unchanged so closing the dialog returns
focus to the same value.
