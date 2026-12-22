# Heatmap

Compare one measurement across two axes, such as pool occupancy by day and hour.
Use one scale and unit throughout. Keep values visible in each cell and include the
period and measure in the caption. Use a [PivotTable](pivot-table.md) to group raw
records and calculate totals.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-heatmap">
    <div class="s2g-table-scroll" role="region" aria-labelledby="pool" tabindex="0">
      <table class="s2g-data-table" data-compact data-sticky-row-headers data-sticky-column-headers>
        <caption id="pool">
          Pool occupancy · 19–20 Dec 2026
        </caption>
        <thead>
          <tr>
            <th scope="col">Hour</th>
            <th scope="col">Sat</th>
            <th scope="col">Sun</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">07:00</th>
            <td data-level="0">0%</td>
            <td aria-label="Closed">×</td>
          </tr>
          <tr>
            <th scope="row">08:00</th>
            <td data-level="1">32%</td>
            <td aria-label="No reading">—</td>
          </tr>
        </tbody>
      </table>
    </div>
    <ul class="s2g-heatmap-key">
      <li data-level="0">0–24%</li>
      <li data-level="1">25–49%</li>
      <li data-level="2">50–74%</li>
      <li data-level="3">75–100%</li>
      <li>× Closed</li>
      <li>— No reading</li>
    </ul>
  </div>
</div>
<script type="module">
  import { connectStickyTableSections } from '@slop2gether/theme/components/data-table.mjs';

  connectStickyTableSections(document.querySelector('.s2g-heatmap table'));
</script>
```

- Give each [DataTable](data-table.md) caption a unique ID. Keep both sets of headers
  short and scoped. Tab to the region and use arrow keys to scroll, or swipe inside it.
- Match each numeric cell's `data-level` to its legend entry, from 0 to 3. Include zero
  as a measurement. Omit the level for unavailable cells and explain their distinct
  symbols in the legend and accessible cell names.
- Set `--s2g-heatmap-color` for the strongest band and check text contrast across all
  four shades in both modes. Adjust `--s2g-table-max-height` to fit the surrounding view.

## React

```tsx
import { Heatmap } from '@slop2gether/react';

function WeekendSwim() {
  return (
    <Heatmap
      caption="Pool occupancy · 19–20 Dec 2026"
      rowHeading="Hour"
      columns={['Sat', 'Sun']}
      rows={[
        { label: '07:00', values: [0, 'closed'] },
        { label: '08:00', values: [32, null] },
      ]}
      scale={[
        { from: 0, label: '0–24%' },
        { from: 25, label: '25–49%' },
        { from: 50, label: '50–74%' },
        { from: 75, label: '75–100%' },
      ]}
      format={(value) => value + '%'}
    />
  );
}
```

Use unique labels on each axis. Supply one value per column in order. Use `'closed'`
for scheduled closures and `null` for missing readings. Absent and non-finite numbers
also show as missing. Translate the symbols with `closedLabel` and `missingLabel`.

Supply four ascending, inclusive lower bounds in `scale`. Values below the first bound
share the first shade. Match the labels to the precision of your data. The optional
`format` function changes the displayed numbers only.
