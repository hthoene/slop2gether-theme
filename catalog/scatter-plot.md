# ScatterPlot

Compare two measurements per item, such as the distance and elevation gain of hiking routes.
Look for a trend, clusters and outliers. Use [LineChart](line-chart.md) for change over time
and [BarChart](bar-chart.md) for one measurement per category.

Each point carries a number that repeats beside its name in the table. Keep the table visible
so readers can find exact values on any screen without hovering or telling colors apart. Aim
for up to about 20 items and sort them by the horizontal value to make the numbers easy to find.

## HTML

Load `base.css` and `components/scatter-plot.css`. Position guides, axis labels and points as
percentages of the full axis range. A 6.4 km route on an axis from 0 to 20 km sits at 32%.
Use `inset-inline-start` for horizontal and `inset-block-end` for vertical positions. Hide the
plot from assistive technology and label the table with the caption.

```html
<div data-s2g-theme="keynote">
  <figure class="s2g-scatter-plot">
    <figcaption id="walks">Day walks in the Ferrow Hills</figcaption>
    <div class="s2g-scatter-plot-chart" aria-hidden="true">
      <bdi>Elevation gain (m)</bdi>
      <div data-axis="y">
        <bdi style="inset-block-end: 0%">0</bdi>
        <bdi style="inset-block-end: 50%">500</bdi>
        <bdi style="inset-block-end: 100%">1000</bdi>
      </div>
      <div data-plot>
        <span data-guide="y" style="inset-block-end: 0%"></span>
        <span data-guide="y" style="inset-block-end: 50%"></span>
        <span data-guide="y" style="inset-block-end: 100%"></span>
        <span data-guide="x" style="inset-inline-start: 0%"></span>
        <span data-guide="x" style="inset-inline-start: 50%"></span>
        <span data-guide="x" style="inset-inline-start: 100%"></span>
        <span data-point style="inset-inline-start: 32%; inset-block-end: 78%">
          <span class="s2g-scatter-plot-number">1</span>
        </span>
        <span data-point style="inset-inline-start: 92.5%; inset-block-end: 18%">
          <span class="s2g-scatter-plot-number">2</span>
        </span>
      </div>
      <div data-axis="x">
        <span style="inset-inline-start: 0%"><bdi>0</bdi></span>
        <span style="inset-inline-start: 50%"><bdi>10</bdi></span>
        <span style="inset-inline-start: 100%"><bdi>20</bdi></span>
      </div>
      <bdi>Distance (km)</bdi>
    </div>
    <div class="s2g-table-scroll" role="region" aria-labelledby="walks" tabindex="0">
      <table class="s2g-data-table" data-compact aria-labelledby="walks">
        <thead>
          <tr>
            <th scope="col">Route</th>
            <th scope="col" data-numeric>Distance</th>
            <th scope="col" data-numeric>Elevation gain</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              <span><span class="s2g-scatter-plot-number">1</span> <bdi>Cinder Stair</bdi></span>
            </th>
            <td data-numeric><bdi>6.4&nbsp;km</bdi></td>
            <td data-numeric><bdi>780&nbsp;m</bdi></td>
          </tr>
          <tr>
            <th scope="row">
              <span><span class="s2g-scatter-plot-number">2</span> <bdi>Low Water Path</bdi></span>
            </th>
            <td data-numeric><bdi>18.5&nbsp;km</bdi></td>
            <td data-numeric><bdi>180&nbsp;m</bdi></td>
          </tr>
        </tbody>
      </table>
    </div>
  </figure>
</div>
```

Give items with identical measurements one point that lists their numbers, such as `3, 7`.
For an item with a missing measurement, omit the point and add `data-unplotted` to its number
in the table. To highlight a match, set `data-active` on the `data-point` element and its row.

## React

```tsx
import { ScatterPlot } from '@slop2gether/react/scatter-plot';

export function DayWalks() {
  return (
    <ScatterPlot
      label="Day walks in the Ferrow Hills"
      itemHeading="Route"
      items={[
        { label: 'Cinder Stair', x: 6.4, y: 780 },
        { label: 'Low Water Path', x: 18.5, y: 180 },
      ]}
      xAxis={{ label: 'Distance', unit: 'km', min: 0 }}
      yAxis={{ label: 'Elevation gain', unit: 'm', min: 0 }}
    />
  );
}
```

- Points and rows are numbered in the order of `items`. Pointing at or tapping either one
  highlights its match and brings an overlapped point to the front. The table already holds
  every value, so this highlight is optional for readers.
- Each axis picks round, evenly spaced steps that cover all plotted values. Optional finite `min`
  and `max` extend the range. Set `min: 0` when the distance from zero matters.
- Put the unit in `unit`. It appears in the axis title and after each table value. Use `format`
  for table values and `formatTick` for axis labels (default `format`). Keep axis labels short.
- Pass `null` for a missing measurement. Rows with a missing or nonfinite value stay in the table
  with an outlined number and `missingLabel` (default `No data`). With no complete pair the
  plot is omitted. With no items the component renders nothing.
- The plot and table sit side by side when there is room and stack on narrow screens.
- Native attributes and the ref target the `figure`. Set `--s2g-scatter-plot-height` for the plot
  height and `--s2g-scatter-plot-grid` for the guides. Change `--s2g-scatter-plot-color` and
  `--s2g-scatter-plot-on-color` together and check the contrast of the numbers in both modes.
