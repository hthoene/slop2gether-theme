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
    <strong aria-hidden="true">80 GB</strong>
    <meter min="0" max="128" value="80" aria-valuetext="80 GB (0 GB – 128 GB)"></meter>
    <small aria-hidden="true">0 GB</small>
    <small aria-hidden="true">128 GB</small>
  </label>
</div>
```

Update the visible numbers, native attributes and `aria-valuetext` together. The visible numbers
are hidden from assistive technology to avoid repeating the value in the accessible name.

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
      formatValue={(n) => `${n} GB`}
    />
  );
}
```

- Supply finite numbers with `max` greater than `min` (default 0). React clamps the reading to
  the range. Show a separate message if exceeding a limit needs attention.
- Pass `threshold` to mark a point on the scale. Its label and formatted value also describe
  the meter to assistive technology. Values outside the scale are ignored.
- Use `formatValue` to localize all numbers and include units. Override `aria-valuetext`
  for a spoken description. Native attributes and the ref target the read-only `meter`, which
  has no tab stop.
- Customize `--s2g-meter-height` (default `--s2g-space-2`), `--s2g-meter-track` (default
  `--s2g-border-strong`) and `--s2g-meter-fill` (default `--s2g-accent-text`) on the meter
  or a parent. Keep the fill distinct from the track in both modes.
