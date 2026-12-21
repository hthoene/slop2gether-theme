# DataTable

Use a native table when the same columns describe every row. Give the table a short caption,
mark column headings with `scope="col"` and use `scope="row"` for the label that identifies each row.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-table-scroll" role="region" aria-labelledby="exports" tabindex="0">
    <table class="s2g-data-table">
      <caption id="exports">
        Recent exports
      </caption>
      <thead>
        <tr>
          <th scope="col">Report</th>
          <th scope="col" data-numeric>Rows</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Audience</th>
          <td data-numeric>12,480</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

- Give each caption a unique ID and reference it from the scroll region. Keep both elements.
  When columns exceed the available width, swipe horizontally or Tab to the region and use
  Left and Right. Tab continues to any links or controls inside the table.
- Keep the identifying column first. Text wraps even within long file names. Add `data-numeric`
  to the heading and cells of a numeric column for end alignment and tabular digits.
  Numeric body values stay together. Use regular text for long identifiers.
- Set `--s2g-table-column-min` (default `8ch`) for text columns and `--s2g-table-inset` (default
  `var(--s2g-space-3)`) for inline padding. In a flex or grid layout, let containing items shrink
  with `min-inline-size: 0` so scrolling stays inside the table.

## React

```tsx
import { DataTable } from '@slop2gether/react/data-table';

<DataTable caption="Recent exports" style={{ '--s2g-table-column-min': '12ch' }}>
  <thead>
    <tr>
      <th scope="col">Report</th>
      <th scope="col" data-numeric>
        Rows
      </th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Audience</th>
      <td data-numeric>12,480</td>
    </tr>
  </tbody>
</DataTable>;
```

The component connects the scroll region to the generated caption. Native attributes and the
ref target the table. Supply the table sections as children. For standalone styles, load
`@slop2gether/theme/base.css` and `@slop2gether/theme/components/data-table.css`.

## Optional column sorting

Replace only the sortable column headings. Use a button with the column label and an empty,
decorative span for the direction indicator. Here the rows are already ordered by count.

```html
<th class="s2g-sortable-header" scope="col" data-numeric aria-sort="ascending">
  <button type="button">Rows<span aria-hidden="true"></span></button>
</th>
```

- Leave `aria-sort` off unsorted headings. Set it on the one active `th` to `ascending` or
  `descending`. The two chevrons become one and the active heading is highlighted.
- Handle the button's click to sort ascending on first activation and reverse on repeat.
  Tab moves between buttons. Enter and Space activate the focused button. Keep focus there.
- Let the application order the rows and update the heading together. Compare raw numbers
  before formatting and use the displayed text for alphabetical order.

In React, use `SortableHeader` inside the header row. The component calls `onSortChange` with
the next direction. Pass `undefined` for inactive columns. Native props and the ref target the
`th`. For example, a single sortable column can own its direction in the parent component.

```tsx
import { useState } from 'react';
import { DataTable, SortableHeader, type SortDirection } from '@slop2gether/react/data-table';

const exportsByReport = [
  { report: 'Audience', rows: 12480 },
  { report: 'Campaigns', rows: 326 },
];

function Exports() {
  const [direction, setDirection] = useState<SortDirection>('ascending');
  const sorted = [...exportsByReport].sort((a, b) =>
    direction === 'ascending' ? a.rows - b.rows : b.rows - a.rows,
  );

  return (
    <DataTable caption="Recent exports">
      <thead>
        <tr>
          <th scope="col">Report</th>
          <SortableHeader data-numeric direction={direction} onSortChange={setDirection}>
            Rows
          </SortableHeader>
        </tr>
      </thead>
      <tbody>
        {sorted.map(({ report, rows }) => (
          <tr key={report}>
            <th scope="row">{report}</th>
            <td data-numeric>{rows}</td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}
```
