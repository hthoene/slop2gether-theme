# DataTable

Use a native table when the same columns describe every row. Give the table a short caption,
mark column headings with `scope="col"` and use `scope="row"` for the label that identifies each row.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-table-scroll" role="region" aria-labelledby="exports" tabindex="0">
    <table
      class="s2g-data-table"
      data-sticky-column-headers
      data-sticky-row-headers
      data-sticky-footer
    >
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
        <tr>
          <th scope="row">Campaigns</th>
          <td data-numeric>326</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Total</th>
          <td data-numeric>12,806</td>
        </tr>
      </tfoot>
    </table>
  </div>
</div>
```

- Give each caption a unique ID and reference it from the scroll region. Keep both elements.
  When columns exceed the available width, swipe horizontally or Tab to the region and use
  Left and Right. Tab continues to any links or controls inside the table.
- Keep the identifying column first among the data columns. Text wraps even within long file names. Add `data-numeric`
  to the heading and cells of a numeric column for end alignment and tabular digits.
  This also puts the sort chevrons before the label so they leave the end edge clear.
  Numeric body values stay together. Use regular text for long identifiers.
- Set `--s2g-table-column-min` (default `8ch`) for text columns and `--s2g-table-inset` (default
  `var(--s2g-space-3)`) for inline padding. In a flex or grid layout, let containing items shrink
  with `min-inline-size: 0` so scrolling stays inside the table.

## React

```tsx
import { DataTable } from '@slop2gether/react/data-table';

<DataTable
  caption="Recent exports"
  stickyColumnHeaders
  stickyFooter
  stickyRowHeaders
  style={{ '--s2g-table-column-min': '12ch' }}
>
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
    <tr>
      <th scope="row">Campaigns</th>
      <td data-numeric>326</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <th scope="row">Total</th>
      <td data-numeric>12,806</td>
    </tr>
  </tfoot>
</DataTable>;
```

The component connects the scroll region to the generated caption. Native attributes and the
ref target the table. Supply the table sections as children. For standalone styles, load
`@slop2gether/theme/base.css` and `@slop2gether/theme/components/data-table.css`.

For a table with `role="grid"`, the scroll region leaves the tab order. Manage cell focus inside
the grid or use [EditableGrid](editable-grid.md) for direct text and number editing.

## Compact rows

Add `data-compact` to the table or pass `compact` to `DataTable` in React to fit more rows
on screen. This reduces vertical cell padding from `--s2g-space-2` to `--s2g-space-1` and
centers cell contents vertically. Omit the option for the default spacing and top alignment.
Sort buttons, selection labels and detail toggles keep their minimum control height, so
rows with controls may stay the same height on touch screens.

## Sticky column headers and footer

- Add `data-sticky-column-headers` to the table or pass `stickyColumnHeaders` in React to
  keep the `thead` at the top as the caption and rows scroll.
- Add `data-sticky-footer` or pass `stickyFooter` to keep the native `tfoot` at the bottom.
  Calculate totals in the application and label their scope, such as “Page total”.
  Keep footer cells aligned with visible columns, including an empty cell for row selection.

Use either option alone or combine them with each other and sticky row headers. Either option
limits the height of the focusable scroll region to `min(20rem, 60svh)`. Short tables still fit
their content. Override `--s2g-table-max-height` on the region, an ancestor or the React component.
Omit both options for the default uncapped height.
Printing shows every row and column heading in place, without the scroll region’s height limit.

In plain HTML, connect the table after rendering. React handles this automatically.
The helper measures both sections as content wraps and keeps focused controls in view.
At least half the region stays available for data. The header takes priority and the footer
scrolls with the rows if it no longer fits. Call the returned function before removing the table.

```js
import { connectStickyTableSections } from '@slop2gether/theme/components/data-table.mjs';

const disconnect = connectStickyTableSections(
  document.querySelector('[data-sticky-column-headers], [data-sticky-footer]'),
);
```

## Sticky row headers

Add `data-sticky-row-headers` to the table or pass `stickyRowHeaders` in React to keep row labels
visible during horizontal scrolling. Omit the option for ordinary scrolling. Put each
`th scope="row"` and its column heading first, after any selection cell. The checkboxes scroll
away while the labels and their heading stay at the start edge. Long labels wrap to leave
room for values. For right-to-left layouts, set `dir="rtl"` on the scroll region or on `DataTable`.

## Optional column sorting

Replace only the sortable column headings. Use a button with the column label and an empty,
decorative span for the direction indicator. Here the rows are already ordered by count.

```html
<th class="s2g-sortable-header" scope="col" data-numeric aria-sort="ascending">
  <button type="button" aria-description="Sort descending">
    Rows<span aria-hidden="true"></span>
  </button>
</th>
```

- Leave `aria-sort` off unsorted headings. Set it on the one active `th` to `ascending` or
  `descending`. The two chevrons become one and the active heading is highlighted.
- Handle the button's click to sort ascending on first activation and reverse on repeat.
  Tab moves between buttons. Enter and Space activate the focused button. Keep focus there.
- Let the application order the rows and update the heading together. Compare raw numbers
  before formatting and use the displayed text for alphabetical order.

In React, `SortableHeader` calls `onSortChange` with alternating directions by default.
Pass `undefined` as the direction for inactive columns. Native props and the ref target the `th`.
The button keeps the column name and describes the next action with `aria-description`.
While locked, the button omits the next action and keeps the current sort indicator.
Translate any of the `ascending`, `descending` and `clear` messages through `sortHints`.

To restore the original order on the third activation, provide `onSortClear`. It runs after
descending order in place of `onSortChange`. Clear the active direction and render the filtered
rows in their original order. Keep filters and selected IDs unchanged.

```tsx
import { useState } from 'react';
import { DataTable, SortableHeader, type SortDirection } from '@slop2gether/react/data-table';

const exportsByReport = [
  { report: 'Audience', rows: 12480 },
  { report: 'Campaigns', rows: 326 },
];

function Exports() {
  const [direction, setDirection] = useState<SortDirection>();
  const sorted = [...exportsByReport];
  if (direction) {
    sorted.sort((a, b) => (direction === 'ascending' ? a.rows - b.rows : b.rows - a.rows));
  }

  return (
    <DataTable caption="Recent exports">
      <thead>
        <tr>
          <th scope="col">Report</th>
          <SortableHeader
            data-numeric
            direction={direction}
            onSortChange={setDirection}
            onSortClear={() => setDirection(undefined)}
          >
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

## Resizable columns

Add a focusable separator at the end of each adjustable heading, outside its sort button.
Give it a name that includes the column label and set the initial width and limits in CSS pixels.
Connect each handle after rendering and call the returned cleanup function when removing it.

```html
<th scope="col" style="inline-size: 208px">
  File name
  <span
    class="s2g-table-resizer"
    role="separator"
    tabindex="0"
    aria-label="File name column width"
    aria-orientation="vertical"
    aria-valuemin="96"
    aria-valuemax="640"
    aria-valuenow="208"
    aria-valuetext="208 px"
  ></span>
</th>
```

```js
import { connectColumnResize } from '@slop2gether/theme/components/data-table.mjs';

const disconnect = connectColumnResize(document.querySelector('.s2g-table-resizer'));
```

- Drag the grip with a mouse or touch. Tab to it and press Left or Right to move the edge by
  8 pixels, including in right-to-left layouts. Home and End select the minimum and maximum.
- With a handle present, a single header row determines the table width. Other data columns
  default to 10rem. Set an explicit inline size on their headings to change it. Values including
  numbers can wrap, and wide tables scroll inside the region. Leave selection cells and sticky
  row headers at their automatic widths so that data stays reachable on narrow screens.

In React, pass a controlled `resize` object to `TableColumnHeader` or `SortableHeader`. The
default bounds are 96 and 640 pixels. Keep widths by column ID, separate from sorting and
selection, so hiding a column or changing pages preserves the user's adjustments.

Set `aria-disabled` to `true` or `"true"` on a React `TableColumnHeader` or `SortableHeader`
to lock that column. Its sort button and resize handle stay in the tab order. The header stops
any active drag at the current width and ignores sorting, clearing and resizing until unlocked.
Other columns remain independent. In plain HTML, mark the controls with `aria-disabled="true"`,
ignore sort clicks and disconnect the resize handler. Reconnect it when unlocking.

```tsx
import { useState } from 'react';
import { DataTable, TableColumnHeader } from '@slop2gether/react/data-table';

function Exports() {
  const [width, setWidth] = useState(208);

  return (
    <DataTable caption="Recent exports" stickyRowHeaders>
      <thead>
        <tr>
          <th scope="col">Report</th>
          <TableColumnHeader
            resize={{
              label: 'File name column width',
              width,
              minWidth: 120,
              onWidthChange: setWidth,
            }}
          >
            File name
          </TableColumnHeader>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Audience</th>
          <td>newsletter-subscribers-2026-03.csv</td>
        </tr>
      </tbody>
    </DataTable>
  );
}
```

## Optional row selection

Add a selection cell before the first data column in the header and in every body row.
The table stylesheet includes [Checkbox](checkbox.md) styles. Give each checkbox an accessible
name that identifies its scope or matches the visible row label.

```html
<thead>
  <tr>
    <th class="s2g-table-selection" scope="col">
      <label>
        <input
          class="s2g-checkbox"
          type="checkbox"
          aria-label="Select all unlocked exports on this page"
        />
      </label>
    </th>
    <th scope="col">Report</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td class="s2g-table-selection">
      <label>
        <input class="s2g-checkbox" type="checkbox" aria-label="Select Audience" value="audience" />
      </label>
    </td>
    <th scope="row">Audience</th>
  </tr>
  <tr>
    <td class="s2g-table-selection">
      <label>
        <input
          class="s2g-checkbox"
          type="checkbox"
          aria-label="Select Clicks"
          value="clicks"
          disabled
        />
      </label>
    </td>
    <th scope="row">Clicks (locked)</th>
  </tr>
</tbody>
```

- Tab to a checkbox and press Space, or click its label. Checked rows are highlighted.
- To lock selection alone, disable the checkbox and mark the row label as locked. Preserve
  the checkbox's current state and keep other actions such as expanding details available.
- Track selected IDs across sorting, filtering and pagination. Derive the header state from
  visible, enabled rows only. Disable and uncheck the header if there are no such rows.
  Otherwise set `checked` when all of them are selected and the DOM property `indeterminate`
  when only some are selected.
- Activating the mixed or unchecked header selects every visible, enabled row. Activating
  the checked header clears those rows. Leave locked and off-page selections unchanged.

In React, pass the same `selectedIds` and optional `disabledIds` sets to every
`TableSelectionCell`, including the header. Omit `disabledIds` to allow every row.
Pass all current page IDs to the header and each row's stable key to its cell.
`onSelectionChange` receives a new set. The ref, class and native attributes target the cell. The
header cell has `scope="col"` unless you pass another `scope`.

```tsx
import { useState } from 'react';
import { DataTable, TableSelectionCell } from '@slop2gether/react/data-table';

type ExportRow = { id: string; report: string; locked?: boolean };

function Exports({ page }: { page: ExportRow[] }) {
  const [selectedIds, setSelectedIds] = useState(new Set<string>());
  const disabledIds = new Set(page.filter((row) => row.locked).map((row) => row.id));
  const selection = { selectedIds, disabledIds, onSelectionChange: setSelectedIds };

  return (
    <DataTable caption="Recent exports">
      <thead>
        <tr>
          <TableSelectionCell
            {...selection}
            visibleIds={page.map(({ id }) => id)}
            label="Select all unlocked exports on this page"
          />
          <th scope="col">Report</th>
        </tr>
      </thead>
      <tbody>
        {page.map(({ id, report, locked }) => (
          <tr key={id}>
            <TableSelectionCell {...selection} rowId={id} label={`Select ${report}`} />
            <th scope="row">{locked ? `${report} (locked)` : report}</th>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}
```

## Column visibility

Put a named group of checkboxes above the scroll region so the controls stay in reach when
the table scrolls. Always render the row identifier and any selection cells. To show why
a column cannot be hidden, use a checked, disabled checkbox and include the reason in its
label. The table stylesheet includes the choice group and checkbox styles.

```html
<fieldset class="s2g-choice-group s2g-table-columns">
  <legend>Visible columns</legend>
  <label class="s2g-choice">
    <input class="s2g-checkbox" type="checkbox" value="report" checked disabled />
    Report (always visible)
  </label>
  <label class="s2g-choice">
    <input class="s2g-checkbox" type="checkbox" value="rows" checked />
    Rows
  </label>
</fieldset>
```

Tab between enabled checkboxes and press Space, or tap a label. On change, set `hidden` on the
matching heading and every corresponding cell together. Keep focus on the checkbox.
Clear sorting if its column disappears. Keep row selection in a separate set of stable IDs.

In React, give `TableColumnPicker` a label and columns with unique string IDs. Set
`alwaysVisible: true` on essential columns. Their checkboxes stay checked and disabled
even if saved preferences omit their IDs from `visibleColumns`. Use `alwaysVisibleLabel`
to translate the “always visible” text in each affected checkbox label.

Pass a localized `allOptionalLabel` to show a group checkbox when there are optional columns.
It counts only optional columns and shows a mixed state when some are visible. Activate it
to show all optional columns, or to hide them if all are already visible.

Set `aria-disabled` to `true` or `"true"` on `TableColumnPicker` to lock column visibility.
Optional checkboxes and the group checkbox stay focusable and keep their checked or mixed
state. Activating them does not call `onVisibilityChange`. Use native `disabled` to remove
the entire group from the tab order.

Each change to an optional column calls `onVisibilityChange` with a new set that includes
all essential IDs. Render essential columns unconditionally, including on the first render.
Filter optional columns once so headings and cells always follow the same order.

```tsx
import { useState } from 'react';
import { DataTable, TableColumnPicker } from '@slop2gether/react/data-table';

const optionalColumns = [
  { id: 'rows', label: 'Rows' },
  { id: 'size', label: 'Size' },
] as const;

function Exports() {
  const [visible, setVisible] = useState(new Set<string>(['report', 'rows', 'size']));
  const optional = optionalColumns.filter(({ id }) => visible.has(id));
  const values = { rows: '12,480', size: '1.8 MB' };

  return (
    <>
      <TableColumnPicker
        label="Visible columns"
        allOptionalLabel="All optional columns"
        columns={[{ id: 'report', label: 'Report', alwaysVisible: true }, ...optionalColumns]}
        visibleColumns={visible}
        onVisibilityChange={setVisible}
      />
      <DataTable caption="Recent exports">
        <thead>
          <tr>
            <th scope="col">Report</th>
            {optional.map(({ id, label }) => (
              <th key={id} scope="col" data-numeric>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Audience</th>
            {optional.map(({ id }) => (
              <td key={id} data-numeric>
                {values[id]}
              </td>
            ))}
          </tr>
        </tbody>
      </DataTable>
    </>
  );
}
```

## Expandable row details

Use the row label as a button to reveal additional information directly below the record.
Keep selection and other actions outside the button.

```html
<tbody>
  <tr>
    <th class="s2g-table-toggle" scope="row" id="audience">
      <button type="button" aria-expanded="false" aria-controls="audience-fields">Audience</button>
    </th>
    <td data-numeric>12,480</td>
  </tr>
  <tr id="audience-fields" hidden>
    <td class="s2g-table-details" headers="audience" colspan="2">
      <div>Email, subscription date, status and language</div>
    </td>
  </tr>
</tbody>
```

- Tab to the row label and press Enter or Space, or tap the label. On click, toggle
  `aria-expanded` and the detail row's `hidden` attribute together. Keep focus on the button.
  To lock the toggle, set `aria-disabled="true"` on the button and ignore clicks.
- Use unique IDs for each heading and detail row. Move both rows together when sorting.
  Count all visible columns in `colspan`, including selection. Keep the inner `div` so long
  details wrap without resizing the columns.
- Keep expanded IDs separate from selected IDs. Use stable record IDs for both sets so that
  sorting, filtering or changing pages preserves each record's state.

In React, render one `ExpandableTableRow` per record. Use text or non-interactive inline content
such as [Highlight](highlight.md) for the button's `label`. Pass an optional `TableSelectionCell` as
`selectionCell` and the cells after the row label as children. The component links both rows
and calls `onExpansionChange` with a new set. Native row attributes apply to the main row. Pass
`headingProps` for the cell with the button, and `detailsRowProps` and `detailsCellProps` for the
row and cell below it, for example to give each an explicit `role` when CSS changes its `display`.

Set `aria-disabled` to `true` or `"true"` on `ExpandableTableRow` to lock its details button.
The button stays focusable. Clicks, taps, Enter and Space leave the details open or closed
without calling `onExpansionChange`. The row still follows changes to `expandedIds`. Skip
locked rows in page actions when those actions should also preserve their state.

```tsx
import { useState } from 'react';
import { DataTable, ExpandableTableRow } from '@slop2gether/react/data-table';

type Report = { id: string; title: string; rows: number; fields: string };

function Exports({ reports }: { reports: Report[] }) {
  const [expandedIds, setExpandedIds] = useState(new Set<string>());

  return (
    <DataTable caption="Recent exports">
      <thead>
        <tr>
          <th scope="col">Report</th>
          <th scope="col" data-numeric>
            Rows
          </th>
        </tr>
      </thead>
      <tbody>
        {reports.map(({ id, title, rows, fields }) => (
          <ExpandableTableRow
            key={id}
            rowId={id}
            label={title}
            expandedIds={expandedIds}
            onExpansionChange={setExpandedIds}
            colSpan={2}
            details={fields}
          >
            <td data-numeric>{rows}</td>
          </ExpandableTableRow>
        ))}
      </tbody>
    </DataTable>
  );
}
```
