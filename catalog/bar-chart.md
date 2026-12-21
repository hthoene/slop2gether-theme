# BarChart

Compare categories measured in the same unit. Use [Meter](meter.md) for a single reading
against a limit. Keep the order and scale stable when switching between periods.

## HTML

Load `base.css` and `components/bar-chart.css`. Set the shared minimum and maximum on the
description list (defaults 0 and 100). Include zero and every value, with the maximum strictly
above the minimum. Set each row's numeric value and repeat it as visible text with its unit.

```html
<div data-s2g-theme="keynote">
  <dl class="s2g-bar-chart" aria-label="Visits by source" style="--s2g-bar-chart-max: 1000">
    <div style="--s2g-bar-chart-value: 840">
      <dt><bdi>Organic search</bdi></dt>
      <dd><bdi>840 visits</bdi></dd>
    </div>
    <div style="--s2g-bar-chart-value: 560">
      <dt><bdi>Email newsletter</bdi></dt>
      <dd><bdi>560 visits</bdi></dd>
    </div>
  </dl>
</div>
```

For signed data, set a negative `--s2g-bar-chart-min`. Positive values extend from zero toward
the inline end and negative values toward the inline start. Keep the sign in the text. The
label and value wrap independently and remain paired without color or graphics. The bars are
decorative. The chart adds no tab stops.

## React

```tsx
import { BarChart } from '@slop2gether/react/bar-chart';

export function Traffic() {
  return (
    <BarChart
      aria-label="Visits by source"
      max={1000}
      items={[
        { id: 'search', label: 'Organic search', value: 840 },
        { id: 'newsletter', label: 'Email newsletter', value: 560 },
      ]}
      formatValue={(value) => `${value} visits`}
    />
  );
}
```

- Supply stable, unique IDs. The scale includes zero and all finite readings. Optional finite
  `min` and `max` extend the range. Values beyond them expand the scale to avoid clipping.
- An empty array renders nothing. Zero has an empty bar. Nonfinite readings display an em dash
  and do not affect the scale. Use `formatValue` to localize finite readings.
- Native attributes and the ref target the `dl`. Set `aria-labelledby` to a visible heading's ID
  or provide an `aria-label`. Customize `--s2g-bar-chart-height`, `--s2g-bar-chart-track` and
  `--s2g-bar-chart-fill` on the chart or an ancestor. Keep the bars distinct from the track.
