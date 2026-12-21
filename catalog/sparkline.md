# Sparkline

Place a short, evenly spaced trend beside a [Metric](metric.md). Keep the current value
visible. Use [LineChart](line-chart.md) for irregular timestamps, labeled values or
multiple series in one plot.

## HTML

Load `base.css`, `components/sparkline.css` and, for this example, `components/metric.css`.
Position each reading as a percentage of the time span and its distance down from the
top of the scale. Connect neighbors only. Draw isolated readings with
`<circle cx="50%" cy="50%" r="2.5"></circle>` at the corresponding coordinates.

```html
<div data-s2g-theme="daylight">
  <dl class="s2g-metric">
    <dt>Orders today</dt>
    <dd>
      <span class="s2g-metric-value">
        9
        <span
          class="s2g-sparkline"
          role="img"
          aria-label="Orders rose from 4 to 9 over six days. Day three is missing. Target 7. vs target +2. Range 6–8. Above range. Lowest 4. Highest 9"
        >
          <svg aria-hidden="true">
            <rect data-target-range="" width="100%" y="20%" height="40%"></rect>
            <line data-target="" x2="100%" y1="40%" y2="40%"></line>
            <line x1="0%" y1="100%" x2="20%" y2="60%"></line>
            <line x1="60%" y1="20%" x2="80%" y2="40%"></line>
            <line x1="80%" y1="40%" x2="100%" y2="0%"></line>
            <svg x="0%" y="100%" width="1" height="1" overflow="visible">
              <path data-lowest="" d="M-3.5 5H3.5L0 9Z" />
            </svg>
            <svg x="100%" y="0%" width="1" height="1" overflow="visible">
              <path data-highest="" d="M-3.5 -5H3.5L0 -9Z" />
            </svg>
            <circle data-latest="" cx="100%" cy="0%" r="3"></circle>
          </svg>
          <span data-target-difference=""><bdi>vs target</bdi> <bdi>+2</bdi></span>
          <span data-range-status=""><bdi>Above range</bdi></span>
        </span>
      </span>
      <span class="s2g-metric-comparison">Target 7 · Range 6–8</span>
    </dd>
  </dl>
</div>
```

## React

```tsx
import { Metric } from '@slop2gether/react/metric';
import { Sparkline } from '@slop2gether/react/sparkline';

export function OrdersToday() {
  return (
    <Metric
      label="Orders today"
      comparison={{ text: 'Target 7 · Range 6–8' }}
      value={
        <>
          9{' '}
          <Sparkline
            values={[4, 6, null, 8, 7, 9]}
            showTargetDifference
            targetDifferenceLabel="vs target"
            highlightLatest
            highlightExtremes
            targetRange={{ label: 'Range', lower: 6, upper: 8 }}
            showTargetRangeStatus
            target={{ label: 'Target', value: 7 }}
            label="Orders rose from 4 to 9 over six days. Day three is missing."
          />
        </>
      }
    />
  );
}
```

## Behavior

- Pass `values` in chronological order, one slot per interval from left to right.
  Use `null` for missing readings. Nonfinite numbers also leave gaps. If no finite values
  remain, React renders nothing. Show a visible message when data is unavailable.
- Enable `highlightLatest` to ring the last finite reading at its original time slot.
  If later readings are missing, indicate the age of the value beside the metric and in
  the image label. In HTML, draw the `data-latest` circle last, replacing the regular dot
  for an isolated reading. Override `--s2g-sparkline-latest` to change the ring color
  (defaults to the trend color).
- Enable `highlightExtremes` to mark every lowest and highest finite reading, including ties.
  Targets, ranges and scale bounds do not count. A flat trend shows both marks at each reading.
  React adds both values to the image name using `formatValue`. Translate “Lowest” and “Highest”
  with `lowestLabel` and `highestLabel`. In HTML, include both values in `aria-label` and position
  a nested SVG at each matching point. Draw `data-lowest` below the point and `data-highest`
  above it. Keep the latest ring when the final reading is also a low or high.
- By default each line spans its own minimum and maximum. A flat series sits at mid-height
  when the bounds coincide. A single slot is centered horizontally.
- Set the same `min` and `max` on related trends to compare changes in the same units.
  Choose bounds that cover all series and targets. Each line expands to include readings
  outside the bounds. Omitted or nonfinite bounds are automatic.
- Enable `zeroLine` to mark zero when the scale spans negative and positive values. It never
  extends the scale. A target at zero takes the place of the solid line. In HTML, place
  `<line data-zero="" x2="100%" y1="75%" y2="75%"></line>` after the range band and before
  the readings for a scale from −2 to 6. Override `--s2g-sparkline-zero` (default
  `--s2g-text-secondary`) to change its color.
- Pass `target={{ label, value }}` to draw a dotted line behind the trend. A finite target
  extends the scale when needed. React appends the target label and value to the image name.
  Use `formatValue` to include units or localize the number. Show the target beside the metric
  for sighted readers. In HTML, place the `data-target` line before the readings and include it in
  `aria-label`. Override `--s2g-sparkline-target` (default `--s2g-text`) to change its color.
- Enable `showTargetDifference` to show the last finite reading minus the target beside the
  curve and in the image name. Trailing gaps are skipped even when `highlightLatest` is off.
  A zero target is valid. An exact match shows `0`. A missing or nonfinite target or nonfinite
  result hides the difference. The scale stays unchanged. Set `targetDifferenceLabel` to
  translate “vs {target label}” and `formatTargetDifference` to format the signed number
  (by default `+2`, `0` or `-2`). In HTML, put `data-target-difference` after the SVG and
  include the same comparison in `aria-label`.
- Pass `targetRange={{ label, lower, upper }}` alone or with `target` to shade a band behind
  the lines. Both limits must be finite with `lower < upper`. React ignores invalid ranges.
  Valid limits extend the scale as needed and appear with the range label in the image name
  using `formatValue`. Show both limits beside the metric. In HTML, draw the `data-target-range`
  rectangle first and include the range in `aria-label`. Override `--s2g-sparkline-target-range`
  (default `--s2g-text-secondary`) to change the band color.
- Enable `showTargetRangeStatus` with a valid `targetRange` to describe the last finite reading
  beside the curve and in the image name. Both limits count as within range. Trailing gaps
  are skipped even when `highlightLatest` is off. Translate “Below range”, “Within range” and
  “Above range” with `belowRangeLabel`, `withinRangeLabel` and `aboveRangeLabel`. In HTML, put
  `data-range-status` after the SVG and any target difference, and repeat it in `aria-label`.
- Supply a localized `label` summarizing the trend, period and gaps. It names the image
  for assistive technology. The graphic has no tab stop. Native attributes and the ref
  target the outer `span`.
- Override `--s2g-sparkline-size` (inline size, default `7rem`), `--s2g-sparkline-height`
  (default `2rem`), `--s2g-sparkline-width` (stroke width, default `2px`) and
  `--s2g-sparkline-color` (default `--s2g-accent-text`) on the component or an ancestor.
