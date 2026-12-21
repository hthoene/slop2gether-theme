# Metric

Use a metric to emphasize one figure. For a set of equally weighted facts, use a
[DescriptionList](description-list.md). Add a [Sparkline](sparkline.md) inside the
value to show a short trend.

## HTML

```html
<div data-s2g-theme="daylight">
  <dl class="s2g-metric">
    <dt>Newsletter subscribers</dt>
    <dd>
      <span class="s2g-metric-value">12,840</span>
      <span class="s2g-metric-comparison">
        <span aria-hidden="true">↑</span>
        Up 840 since last month
      </span>
    </dd>
  </dl>
</div>
```

Load `base.css` and `components/metric.css`. Omit the comparison span when there is no
baseline. Keep the optional symbol hidden from assistive technology. For a missing reading,
add `data-missing` to the value span, write a visible message there and omit the comparison.

## React

```tsx
import { Metric } from '@slop2gether/react/metric';

export function DeliverySummary() {
  return (
    <div>
      <Metric
        label="Unsubscribes"
        value={0}
        comparison={{ direction: 'down', text: 'Down 12 from last month' }}
      />
      <Metric label="Open rate" value={null} missingLabel="Not tracked" />
    </div>
  );
}
```

Pass a number, a string with units or an inline element such as [FormattedNumber](formatted-number.md)
as `value`. The app calculates the change and supplies the comparison text. Native attributes and
the ref target the `dl`.

## Behavior

- Pass `null` for a missing reading. React shows `missingLabel` (default `No data`) and hides
  the comparison for `null`, an empty string, `NaN` and either infinity. Both `0` and `"0"`
  keep their value and comparison.
- Write the direction, amount and baseline in `comparison.text`. For no change, use wording
  such as “Same as last month”. The optional `direction` (`up`, `down` or `unchanged`) adds a
  decorative symbol. A decrease can be desirable, so the symbols carry no success or error color.
- The metric is read-only and has no tab stop. Long labels, values and comparisons wrap.
- Override `--s2g-metric-value-size` (default `--s2g-font-size-xl`), `--s2g-metric-gap`
  (default `--s2g-space-1`) or `--s2g-metric-comparison-color` (default `--s2g-text-secondary`)
  on a metric or its container.
