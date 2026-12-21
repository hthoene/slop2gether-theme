# FormattedNumber

Display a localized number or range in a [Metric](metric.md), a [DataTable](data-table.md)
or running text. Use [FileSize](file-size.md) for automatic byte units and
[NumberField](number-field.md) for editable values.

## HTML

Load `base.css` and `components/formatted-number.css`. Render the full formatted string
inside one `bdi` so surrounding text cannot reorder the sign, digits or currency symbol.

```html
<div data-s2g-theme="daylight" dir="rtl" lang="ar">
  التغيير
  <bdi class="s2g-formatted-number" id="change" dir="auto" lang="en-US">-12.5%</bdi>
</div>
<script type="module">
  import { formatNumber } from '@slop2gether/theme/components/formatted-number.mjs';

  const change = document.querySelector('#change');
  change.textContent = formatNumber(-0.125, change.lang, {
    style: 'percent',
    maximumFractionDigits: 1,
  });
</script>
```

## React

Load `components/metric.css` as well for this example.

```tsx
import { FormattedNumber, Metric } from '@slop2gether/react';

export function UnitPrice() {
  return (
    <Metric
      label="Unit price"
      value={
        <FormattedNumber
          value={[4.5, 18]}
          locale="de-DE"
          options={{ style: 'currency', currency: 'EUR' }}
        />
      }
    />
  );
}
```

## Behavior

- Pass a number or bigint. Omit `options` for decimal formatting. Both APIs use
  `Intl.NumberFormat` and default to the runtime locale. Set the same explicit `locale`
  on server and client for hydration. React sets `lang` from it and forwards attributes
  and the ref to the read-only `bdi`.
- For a range, pass a pair of numbers or bigints in display order, such as
  `formatNumber([4.5, 18], 'de-DE')`. Both APIs use `Intl.NumberFormat.formatRange`
  for locale-specific separators, shared symbols and rounding. Keep the entire range
  inside one `bdi`, including when the surrounding text reads in the opposite direction.
- A `null` or `NaN` value at either end replaces the entire range with “No data”.
  The same applies to a single missing value. Zero remains valid. Translate the message
  with the React `missingLabel` prop or the fourth argument to `formatNumber`, as in
  `formatNumber([0, null], 'de-DE', undefined, 'Keine Daten')`. Override `lang` if
  the message uses a different language from the number format.
- Currency requires a currency code. Pass major units. Percentages take a ratio, so
  `0.125` becomes 12.5% in English with `maximumFractionDigits: 1`.
- Keep the formatter's spacing and directional marks intact. In tables put `data-numeric`
  on the header and cells for alignment. Sort by the original numeric value.

Try the [interactive example](../examples/gallery/FormattedNumber.example.tsx).
