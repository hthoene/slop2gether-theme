# Meter

Use a meter for a measurement within a known range. Choose [Progress](progress.md) for a task
over time or [Slider](slider.md) to let someone adjust a value.

## HTML

Load `base.css` and `components/meter.css`. The label names the native meter. Repeat the unit
on the reading and both ends of the scale so the numbers make sense without color.

```html
<div data-s2g-theme="daylight">
  <label class="s2g-meter">
    <span>Storage used</span>
    <strong aria-hidden="true"><bdi>80 GB</bdi></strong>
    <meter
      min="0"
      max="128"
      value="80"
      aria-valuetext="80 GB (0 GB – 128 GB)"
      aria-describedby="storage-warning storage-target"
    ></meter>
    <small aria-hidden="true"><bdi>0 GB</bdi></small>
    <small aria-hidden="true"><bdi>128 GB</bdi></small>
    <span data-marker aria-hidden="true" style="--s2g-meter-position: 75%"></span>
    <span data-threshold id="storage-warning" aria-hidden="true">
      <bdi>
        Warn at <bdi>96 GB</bdi> (<bdi data-threshold-difference>16 GB below threshold</bdi>)
      </bdi>
    </span>
    <span
      data-band
      aria-hidden="true"
      style="--s2g-meter-target-lower: 37.5%; --s2g-meter-target-upper: 68.75%"
    ></span>
    <span data-target-range id="storage-target" aria-hidden="true">
      <bdi>
        Target range <bdi>48 GB</bdi> – <bdi>88 GB</bdi> (<bdi data-range-status>Within range</bdi>)
      </bdi>
    </span>
  </label>
</div>
```

Update the visible numbers, native attributes and `aria-valuetext` together. The visible numbers
are hidden from assistive technology to avoid repeating the value in the accessible name.

Position a threshold marker with `--s2g-meter-position` as a percentage of the scale. Keep the
optional distance in its label and include that label's ID in `aria-describedby`.

For an optional target band, set each boundary to its percentage along the scale from `min`
to `max`. Include the range label's ID in `aria-describedby` alongside any other descriptions.
Keep the optional status inside this label and update it whenever the reading or limits change.

## React

```tsx
import { Meter } from '@slop2gether/react/meter';

export function Storage({ used }: { used: number }) {
  return (
    <Meter
      label="Storage used"
      value={used}
      max={128}
      threshold={{ label: 'Warn at', value: 96 }}
      showThresholdDifference
      targetRange={{ label: 'Target range', lower: 48, upper: 88 }}
      showTargetRangeStatus
      formatValue={(n) => `${n} GB`}
    />
  );
}
```

- Supply finite numbers with `max` greater than `min` (default 0). React clamps the reading to
  the range. Show a separate message if exceeding a limit needs attention.
- Pass `threshold` to mark a point on the scale. Its label and formatted value also describe
  the meter to assistive technology. Values outside the scale are ignored.
- Enable `showThresholdDifference` to append the distance below or above a visible threshold,
  or “Threshold reached” at equality. To localize the entire phrase, supply
  `formatThresholdDifference(difference, distance)`. The first argument is the clamped reading
  minus the threshold. The second is the absolute distance formatted by `formatValue`.
- Pass `targetRange` alone or with `threshold` to highlight a band. The label and both formatted
  limits also describe the meter. The band and label appear only if
  `min <= lower < upper <= max`. Set `--s2g-meter-target-range` (default `--s2g-text-secondary`)
  on the label or an ancestor to change the band and legend color.
- Enable `showTargetRangeStatus` to describe the clamped reading in the target range label.
  Both limits count as within range. Localize “Below range”, “Within range” and “Above range”
  with `belowRangeLabel`, `withinRangeLabel` and `aboveRangeLabel`. The threshold is independent.
- Use `formatValue` to localize all numbers and include units. Override `aria-valuetext`
  for a spoken description. Native attributes and the ref target the read-only `meter`, which
  has no tab stop.
- Customize `--s2g-meter-height` (default `--s2g-space-2`), `--s2g-meter-track` (default
  `--s2g-border-strong`) and `--s2g-meter-fill` (default `--s2g-accent-text`) on the meter
  or a parent. Keep the fill distinct from the track in both modes.
