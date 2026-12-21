# LineChart

Show a trend over time or compare named series in the same unit. Use
[BarChart](bar-chart.md) to compare categories. Keep the caption, readings and gaps visible.
Use a small number of lines so readers can follow them across intersections. Give each line a
distinct stroke and marker, then repeat both in its column header.

To compare readings against a target, draw a dotted line without markers. Repeat its pattern
beside the target label and formatted value outside the plot so the text stays readable at any width.
To show each reading minus the target, add a `span` with `data-target-difference` after the
value in its list item, table cell and interactive summary. Wrap the label and signed result
in separate `bdi` elements. Omit the span for gaps.
For a target range, draw an outlined band behind the readings and target line. Repeat the
outline beside the range label and both formatted limits so the range is clear without color.
To describe each reading's position, follow the value and any target difference with a
`span` carrying `data-range-status` and wrap the description in a `bdi`.

When the scale crosses zero, you can replace the middle guide with a solid zero line.
For example, on a scale from −4 to 8, zero sits two thirds of the way down the plot.

## HTML

Load `base.css` and `components/line-chart.css`. Hide the decorative plot and legend samples
from assistive technology. Position points by elapsed time and distance down from the upper
bound as percentages of the shared ranges. Connect adjacent readings only. Use matching
`data-series` numbers on plot groups and legend samples. Keep row and column headers in a
focusable scroll region so the values remain accessible on narrow screens.
For two series, add `data-difference` to the table and append a column headed with the
subtraction order. Keep the difference out of the plot and legend.

To highlight each series’ latest available reading, draw a `circle` with `data-latest` and
`r="9"` behind its marker at the same coordinates. Place a `bdi` with `data-latest` and a
localized label before the corresponding value in the table or description list.

To mark the lowest and highest readings, position a 1 × 1 nested SVG with visible overflow
at each matching point. Draw a downward triangle below each low and an upward triangle above
each high. Add matching `data-lowest` or `data-highest` attributes to the paths and the
localized `bdi` labels before the values. Keep the latest ring when the same point has both roles.

For the optional zero line, replace the middle guide with a `<line data-zero="" x2="100%">`
after the range band. Set both y coordinates to the position of zero. If the target is zero,
use its dotted line alone. Add `data-zero` to the vertical axis container, insert a formatted
zero between the two bounds and set `grid-template-rows` in proportion to their magnitudes
(e.g. `2fr auto 1fr` for −4 to 8).

```html
<div data-s2g-theme="keynote">
  <figure class="s2g-line-chart">
    <figcaption>Outdoor temperature</figcaption>
    <p>
      <svg aria-hidden="true" width="36" height="14">
        <line data-target="" x1="2" x2="34" y1="50%" y2="50%" />
      </svg>
      <span><bdi>Target</bdi> <bdi>8 °C</bdi></span>
    </p>
    <p>
      <svg aria-hidden="true" width="36" height="14">
        <rect data-target-range="" x="1" y="1" width="34" height="12" />
      </svg>
      <span><bdi>Target range</bdi> <bdi>6 °C</bdi> – <bdi>9 °C</bdi></span>
    </p>
    <div aria-hidden="true">
      <div><bdi>10 °C</bdi><bdi>0 °C</bdi></div>
      <svg>
        <g>
          <line x2="100%" />
          <line x2="100%" y1="50%" y2="50%" />
          <line x2="100%" y1="100%" y2="100%" />
        </g>
        <rect data-target-range="" width="100%" y="10%" height="30%" />
        <line data-target="" x2="100%" y1="20%" y2="20%" />
        <g data-series="1">
          <line x1="0%" y1="80%" x2="25%" y2="30%" />
          <line x1="25%" y1="30%" x2="100%" y2="60%" />
          <circle cx="0%" cy="80%" r="4" />
          <svg x="0%" y="80%" width="1" height="1" overflow="visible">
            <path data-lowest="" d="M-5 12H5L0 18Z" />
          </svg>
          <circle cx="25%" cy="30%" r="4" />
          <svg x="25%" y="30%" width="1" height="1" overflow="visible">
            <path data-highest="" d="M-5 -12H5L0 -18Z" />
          </svg>
          <circle data-latest="" cx="100%" cy="60%" r="9" />
          <circle cx="100%" cy="60%" r="4" />
        </g>
        <g data-series="2">
          <line x1="0%" y1="50%" x2="25%" y2="40%" />
          <rect x="0%" y="50%" width="8" height="8" transform="translate(-4 -4)" />
          <svg x="0%" y="50%" width="1" height="1" overflow="visible">
            <path data-lowest="" d="M-5 12H5L0 18Z" />
          </svg>
          <circle data-latest="" cx="25%" cy="40%" r="9" />
          <rect x="25%" y="40%" width="8" height="8" transform="translate(-4 -4)" />
          <svg x="25%" y="40%" width="1" height="1" overflow="visible">
            <path data-highest="" d="M-5 -12H5L0 -18Z" />
          </svg>
        </g>
      </svg>
      <div><bdi>09:00</bdi><bdi>13:00</bdi></div>
    </div>
    <section aria-label="Outdoor temperature" tabindex="0">
      <table>
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">
              <svg aria-hidden="true" width="36" height="14" data-series="1">
                <line x2="100%" y1="50%" y2="50%" />
                <circle cx="50%" cy="50%" r="4" />
              </svg>
              Today
            </th>
            <th scope="col">
              <svg aria-hidden="true" width="36" height="14" data-series="2">
                <line x2="100%" y1="50%" y2="50%" />
                <rect x="50%" y="50%" width="8" height="8" transform="translate(-4 -4)" />
              </svg>
              Yesterday
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">09:00</th>
            <td><bdi data-lowest="">Lowest</bdi> <bdi>2 °C</bdi></td>
            <td><bdi data-lowest="">Lowest</bdi> <bdi>5 °C</bdi></td>
          </tr>
          <tr>
            <th scope="row">10:00</th>
            <td><bdi data-highest="">Highest</bdi> <bdi>7 °C</bdi></td>
            <td>
              <bdi data-highest="">Highest</bdi> <bdi data-latest="">Latest</bdi> <bdi>6 °C</bdi>
            </td>
          </tr>
          <tr>
            <th scope="row">13:00</th>
            <td><bdi data-latest="">Latest</bdi> <bdi>4 °C</bdi></td>
            <td>No data</td>
          </tr>
        </tbody>
      </table>
    </section>
  </figure>
</div>
```

## React

```tsx
import { LineChart } from '@slop2gether/react/line-chart';

export function Temperature() {
  const today = [
    { time: 9, label: '09:00', value: 2 },
    { time: 10, label: '10:00', value: 7 },
    { time: 13, label: '13:00', value: 4 },
  ];
  const yesterday = [
    { time: 9, label: '09:00', value: 5 },
    { time: 10, label: '10:00', value: 6 },
    { time: 13, label: '13:00', value: null },
  ];

  return (
    <LineChart
      label="Outdoor temperature"
      interactive
      showDifference
      showTargetDifference
      showTargetRangeStatus
      formatDifference={(value) => `${value > 0 ? '+' : ''}${value} °C`}
      highlightLatest
      highlightExtremes
      min={0}
      max={10}
      target={{ label: 'Target', value: 8 }}
      targetRange={{ label: 'Target range', lower: 6, upper: 9 }}
      series={[
        { label: 'Today', items: today },
        { label: 'Yesterday', items: yesterday },
      ]}
      formatValue={(value) => `${value} °C`}
    />
  );
}
```

- For one trend, pass `items={today}` in place of `series`. The chart pairs each timestamp
  with its reading in a description list that wraps on narrow screens.
- For comparisons, supply distinct series labels. The first four lines use circles, squares,
  triangles and diamonds with different strokes. Further lines have numbered markers.
  Localize the first column with `timeLabel` (default `Time`).
- Supply unique numeric times per series with a consistent unit and localized labels.
  The chart ignores nonfinite times, sorts all timestamps together and preserves unequal
  intervals. The first label for each time wins. A single time sits in the middle.
- Enable `interactive` to explore a time with the pointer, touch or keyboard. The cursor starts
  at the last timestamp and snaps to the nearest timestamp by elapsed time, including gaps.
  Arrow keys step through timestamps. Home and End select the first and last. The plot is a
  slider named with `label` and `timeLabel`. Its accessible value and the summary below the
  plot include the time and every series’ formatted reading or `missingLabel`. Keep the full
  list or table available. Mark the matching table row or description list group with
  `aria-current="true"` as the cursor moves. React keeps this in sync with the slider.
- With exactly two series, enable `showDifference` to include the second reading minus the
  first in the table, interactive summary and slider's `aria-valuetext`. The scale stays
  unchanged. Only compare readings at the same numeric time. Gaps and nonfinite results
  show `missingLabel`. Equal readings give `0`. Positive values have a leading `+`.
  Use `differenceLabel` to translate the default heading (e.g. `Yesterday minus Today`)
  and `formatDifference` to format the signed result independently of `formatValue`.
- Enable `highlightLatest` to ring the finite reading with the greatest time in each series.
  Trailing gaps keep their space. The scale and marker shapes stay the same. Localize the
  matching label in the list or table with `latestLabel` (default `Latest`).
- Enable `highlightExtremes` to mark all tied lows and highs in each series. Only finite
  readings count. A single reading or a constant series gets both labels. Use `lowestLabel`
  (default `Lowest`) and `highestLabel` (default `Highest`) to translate them. Combine with
  `highlightLatest` to keep the ring and latest label on the same reading.
- Optional finite `min` and `max` extend the shared vertical scale. The range always includes
  all finite values. A constant value with no extra range is centered. Use `formatValue`
  for readings and scale labels.
- Enable `zeroLine` to mark zero with a line and a `formatValue(0)` axis label when the
  shared scale spans negative and positive values. It never extends the scale. Override
  `--s2g-line-chart-zero` to change the line and label color.
- Pass `target={{ label, value }}` with either data format. A finite target extends the scale
  when needed and uses the same `formatValue` as readings. Nonfinite targets are ignored.
  Set `--s2g-line-chart-target` to change the line and its legend sample together.
- Enable `showTargetDifference` with a finite `target` to show each reading minus the target
  in the list or table, interactive summary and slider's `aria-valuetext`. Gaps keep just
  `missingLabel`. Exact matches give `0` and positive differences start with `+`. Set
  `targetDifferenceLabel` to translate the default `vs <target label>`. Both comparisons use
  `formatDifference` for signs and units. Override `formatTargetDifference` to format only the
  target comparison. Neither comparison changes the scale.
- Pass `targetRange={{ label, lower, upper }}` with either data format, alone or with `target`.
  Both limits extend the scale as needed and use `formatValue`. The chart ignores the range
  unless both limits are finite and `lower < upper`. Use `--s2g-line-chart-target-range` to
  customize the band and its legend sample together.
- Enable `showTargetRangeStatus` to label readings in the list or table, interactive summary
  and slider's `aria-valuetext`. Use `belowRangeLabel`, `withinRangeLabel` and `aboveRangeLabel`
  to translate “Below range”, “Within range” and “Above range”. The chart compares unrounded
  readings against both inclusive limits. Gaps and invalid or absent ranges get no status.
- Supply `null` for a missing reading. Nonfinite values and times present only in other series
  also break the affected line and display `missingLabel` (default `No data`). With no finite
  readings the chart omits the plot. With no valid times it renders nothing.
- Native attributes and the ref target the `figure`. Override `--s2g-line-chart-height`
  (plot height), `--s2g-line-chart-width` (stroke width), `--s2g-line-chart-grid` (guide color)
  and `--s2g-line-chart-color` (default series color) locally or on an ancestor. Use
  `--s2g-line-chart-second`, `--s2g-line-chart-third` and `--s2g-line-chart-fourth`
  to change the corresponding series and legend samples together. The first series follows
  `--s2g-accent-text`. When customizing the accent, keep adjacent lines distinct in both modes
  and retain the stroke patterns and marker shapes.
