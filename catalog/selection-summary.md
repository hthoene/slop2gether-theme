# SelectionSummary

Use below a spreadsheet to check selected numbers without writing a formula. Keep one row per
column, even when two columns share a unit. Show units in the row label or on both the sum
and average. Count only finite numbers, including zero. Ignore text, blanks and missing values.
Omit rows with no numbers and give a short hint when the entire selection is empty.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/selection-summary.css`.
Update the contents of the live region as the selection or source values change. Use scoped
headers and leave the keyboard focus in the grid.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-selection-summary" aria-live="polite" aria-atomic="true">
    <table aria-label="Selection">
      <thead>
        <tr>
          <th scope="col">Selection</th>
          <th scope="col">Count</th>
          <th scope="col">Sum</th>
          <th scope="col">Average</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">In stock</th>
          <td>3</td>
          <td>5</td>
          <td>1.67</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

## React

```tsx
import { SelectionSummary } from '@slop2gether/react/selection-summary';

const units = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

function StockSummary() {
  return (
    <SelectionSummary
      columns={[{ id: 'stock', label: 'In stock', values: [0, 2, null, 3], format: units.format }]}
    />
  );
}
```

Give each column a unique `id` and a short `label`. The optional `format` function applies to
the sum and average after aggregation. The default uses US decimal notation with up to three
fraction digits. For money, sum integer minor units and convert when formatting. Translate
`selection`, `count`, `sum`, `average` and `empty` through `labels`. The ref and native div
props target the live region.

With [EditableGrid](editable-grid.md), use
`renderSelection={(columns) => <SelectionSummary columns={columns} />}`. Supply formatted
currency separately from the numeric values as in the
[workshop workbook](../examples/gallery/workshop-workbook.tsx).
