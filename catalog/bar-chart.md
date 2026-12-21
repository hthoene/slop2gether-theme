# BarChart

Compare categories or grouped series measured in the same unit. Use [Meter](meter.md) for
a single reading against a limit. Keep the order and scale stable when switching between periods.

## HTML

Load `base.css` and `components/bar-chart.css`. Set the shared minimum and maximum on the
description list (defaults 0 and 100). Include zero and every value, with the maximum strictly
above the minimum. Set each row's numeric value and repeat it as visible text with its unit.

```html
<div data-s2g-theme="keynote">
  <dl
    class="s2g-bar-chart"
    aria-label="Visits by source"
    style="--s2g-bar-chart-max: 1000; --s2g-bar-chart-target-value: 700"
  >
    <div data-target>
      <dt><bdi>Target</bdi></dt>
      <dd><bdi>700 visits</bdi></dd>
    </div>
    <div style="--s2g-bar-chart-value: 840">
      <dt><bdi>Organic search</bdi></dt>
      <dd>
        <bdi><bdi data-highest>Highest</bdi> <bdi>840 visits</bdi></bdi>
      </dd>
    </div>
    <div data-missing>
      <dt><bdi>Email newsletter</bdi></dt>
      <dd><bdi>Not tracked</bdi></dd>
    </div>
    <div style="--s2g-bar-chart-value: 0">
      <dt><bdi>Social media</bdi></dt>
      <dd>
        <bdi><bdi data-lowest>Lowest</bdi> <bdi>0 visits</bdi></bdi>
      </dd>
    </div>
  </dl>
</div>
```

For a missing reading, replace the numeric style with `data-missing` on the row (on the `dd`
for grouped bars). Provide a visible label. A dashed line replaces the track and any target markers.
Keep measured zeros numeric so they retain the empty track and any target marker.

To mark extremes, nest a `bdi[data-lowest]` or `bdi[data-highest]` label and a separate
`bdi` for the value inside the reading's outer `bdi`. Mark every tie within each series.
Keep any zero line directly inside the outer `bdi`.

For a shared goal, set `--s2g-bar-chart-target-value` on the list and include it in the scale.
Use a leading `div[data-target]` for the label and formatted value so screen readers announce
the goal once. Keep each reading in the last `bdi` of its `dd` to draw the marker on every bar,
including grouped bars. Omit the target row and variable to hide the goal.

To show the difference from the target, add a `span[data-target-difference]` after the value
inside the reading's outer `bdi`. Wrap the label and signed result in separate `bdi` elements.
Omit the span for missing readings.

For a band, set `--s2g-bar-chart-target-lower` and `--s2g-bar-chart-target-upper` on the list.
Include both limits in the scale. Add a `div[data-target-range]` with the label and both
formatted limits before the readings. The band and the single target work together or separately.
To describe each reading's position, add a `span[data-range-status]` inside its outer
`bdi`. Include both limits in the range and omit the status for missing readings.

For signed data, set a negative `--s2g-bar-chart-min`. Positive values extend from zero toward
the inline end and negative values toward the inline start. Keep the sign in the text. The
label and value wrap independently and remain paired without color or graphics. The bars are
decorative. The chart adds no tab stops.

On a scale that crosses zero, add an empty `<span data-zero></span>` inside the last `bdi`
of each measured reading, including zero. The line appears above the target range and mirrors
with the bars in RTL. Omit the span for missing readings or when the target already marks zero.

For grouped bars, add `data-grouped` to the list. Use one `dt` per category and one `dd` per
series. Move the numeric value to each `dd`. Repeat the series name before each reading in a
consistent order so the comparison still works without color. For two series, optionally append
a text-only `dd[data-difference]` with the comparison direction and signed difference.

```html
<div data-s2g-theme="daylight">
  <dl
    class="s2g-bar-chart"
    data-grouped
    aria-label="Monthly change in visits by source"
    style="
      --s2g-bar-chart-min: -400;
      --s2g-bar-chart-max: 1000;
      --s2g-bar-chart-target-lower: 300;
      --s2g-bar-chart-target-upper: 700;
    "
  >
    <div data-target-range>
      <dt><bdi>Target range</bdi></dt>
      <dd><bdi>+300 visits</bdi> – <bdi>+700 visits</bdi></dd>
    </div>
    <div>
      <dt><bdi>Email newsletter</bdi></dt>
      <dd data-series="1" style="--s2g-bar-chart-value: -320">
        <bdi>April</bdi>
        <bdi>
          -320 visits
          <span data-range-status><bdi>Below range</bdi></span>
          <span data-zero></span>
        </bdi>
      </dd>
      <dd data-series="2" style="--s2g-bar-chart-value: 950">
        <bdi>May</bdi>
        <bdi>
          +950 visits
          <span data-range-status><bdi>Above range</bdi></span>
          <span data-zero></span>
        </bdi>
      </dd>
      <dd data-difference>
        <bdi>May minus April</bdi>
        <bdi>+1,270 visits</bdi>
      </dd>
    </div>
  </dl>
</div>
```

## React

```tsx
import { BarChart } from '@slop2gether/react/bar-chart';

export function Traffic() {
  return (
    <BarChart
      aria-label="Visits by source"
      max={1000}
      highlightExtremes
      missingLabel="Not tracked"
      target={{ label: 'Target', value: 700 }}
      showTargetDifference
      formatDifference={(value) => `${value > 0 ? '+' : ''}${value} visits`}
      items={[
        { id: 'search', label: 'Organic search', value: 840 },
        { id: 'newsletter', label: 'Email newsletter', value: null },
        { id: 'social', label: 'Social media', value: 0 },
      ]}
      formatValue={(value) => `${value} visits`}
    />
  );
}
```

For grouped bars, pass `series` instead of `items`. Give each series a distinct label. Match
categories by ID across series, even when the order differs. The first occurrence of each ID
sets its label and position.

```tsx
import { BarChart } from '@slop2gether/react/bar-chart';

export function TrafficChange() {
  return (
    <BarChart
      aria-label="Monthly change in visits by source"
      zeroLine
      showDifference
      formatDifference={(value) =>
        `${value.toLocaleString('en', { signDisplay: 'exceptZero' })} visits`
      }
      highlightExtremes
      targetRange={{ label: 'Target range', lower: 300, upper: 700 }}
      showTargetRangeStatus
      series={[
        {
          label: 'April',
          items: [
            { id: 'search', label: 'Organic search', value: 840 },
            { id: 'newsletter', label: 'Email newsletter', value: -320 },
          ],
        },
        {
          label: 'May',
          items: [
            { id: 'search', label: 'Organic search', value: 620 },
            { id: 'newsletter', label: 'Email newsletter', value: 950 },
          ],
        },
      ]}
      formatValue={(value) => `${value} visits`}
    />
  );
}
```

- Supply stable, unique IDs within each series. The scale includes zero and all finite readings.
  Optional finite `min` and `max` extend the range. Values beyond them expand the scale to avoid clipping.
- Enable `showDifference` for exactly two series to subtract the first reading from the second
  for each ID. The result leaves the scale unchanged. Translate the default “May minus April”
  pattern with `differenceLabel`, preserving the direction. Use `formatDifference` for localized
  signs and units independently of `formatValue`. The default adds a plus sign to positive
  results. Equal readings show zero. Missing readings show `missingLabel` without formatting.
- Enable `highlightExtremes` to label every tied low and high within each series. Only finite
  readings count. Scale limits, targets and missing readings are excluded. A single reading
  or a constant series gets both labels. Translate them with `lowestLabel` (default `Lowest`)
  and `highestLabel` (default `Highest`).
- Enable `zeroLine` to mark the shared origin when the scale spans negative and positive values.
  It leaves the scale unchanged and skips missing readings. A target at zero serves as the
  only marker there. Set `--s2g-bar-chart-zero` to change the zero line color.
- Pass `target={{ label, value }}` with either data format. A finite target extends the scale
  when needed and uses the same `formatValue` as readings. Nonfinite targets are ignored.
  Set `--s2g-bar-chart-target` to change the color of the markers and the sample beside the label.
- Enable `showTargetDifference` with a finite `target` to show each reading minus the target
  for individual or grouped bars. Exact matches show zero. Missing readings keep only
  `missingLabel`. Translate the default `vs <target label>` with `targetDifferenceLabel`.
  Both comparisons use `formatDifference` for signs and units. Set `formatTargetDifference` to
  customize just the target comparison. Neither comparison changes the scale.
- Pass `targetRange={{ label, lower, upper }}` to highlight a shared interval. Both limits
  extend the scale as needed and use `formatValue`. The chart ignores ranges unless both
  limits are finite and `lower < upper`. Set `--s2g-bar-chart-target-range` to change the
  band and its legend sample.
- Enable `showTargetRangeStatus` with a valid `targetRange` to label each measured bar
  `Below range`, `Within range` or `Above range`. Both limits count as within range.
  Translate the labels with `belowRangeLabel`, `withinRangeLabel` and `aboveRangeLabel`.
  The status stays with the reading, including in grouped bars. Missing readings have no status.
- Pass `null` for a missing reading. Nonfinite values and categories absent from a series
  also display `missingLabel` (default `No data`). These readings do not affect the scale.
  Only finite values, including zero, go through `formatValue`. An empty array renders nothing.
- Native attributes and the ref target the `dl`. Set `aria-labelledby` to a visible heading's ID
  or provide an `aria-label`. Customize `--s2g-bar-chart-height` (default `--s2g-space-2`),
  `--s2g-bar-chart-track` and
  `--s2g-bar-chart-fill` on the chart or an ancestor. Use `[data-series="2"]` to set the fill of the
  second series alone. The first series follows `--s2g-accent-text`. Keep series labels visible
  and check the bars against the track in both modes after changing the accent.
