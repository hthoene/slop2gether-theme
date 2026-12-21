# RangeSlider

Choose two inclusive limits on one numeric scale. Use [Slider](slider.md) for a single value.
Load the base and `components/range-slider.css`, which includes Slider and FormGroup.

```html
<div data-s2g-theme="keynote">
  <fieldset class="s2g-form-group s2g-range-slider">
    <legend>Nightly price</legend>
    <div
      class="s2g-range-scale"
      id="price"
      style="
        --s2g-range-lower: 0.2;
        --s2g-range-upper: 0.72;
        --s2g-range-min-span: 0.2;
        --s2g-range-lower-min: 0.12;
        --s2g-range-upper-max: 0.8;
      "
    >
      <label class="s2g-slider">
        <span>Minimum</span>
        <span aria-hidden="true">$50</span>
        <input type="range" name="minPrice" min="30" max="130" step="5" value="50" />
      </label>
      <span data-marks aria-hidden="true">
        <i style="inset-inline-start: 50%"></i>
      </span>
      <label class="s2g-slider">
        <span>Maximum</span>
        <span aria-hidden="true">$180</span>
        <input type="range" name="maxPrice" min="100" max="200" step="5" value="180" />
      </label>
    </div>
    <span data-bounds><bdi>$0</bdi><bdi>$250</bdi></span>
  </fieldset>
</div>
<script type="module">
  import { getRangeSliderBounds } from '@slop2gether/theme/components/range-slider.mjs';

  const scale = document.getElementById('price');
  const [lower, upper] = scale.querySelectorAll('input');

  const min = 0;
  const max = 250;
  const span = max - min;

  function updateRange() {
    const bounds = getRangeSliderBounds({
      min,
      max,
      step: 5,
      minSpan: 50,
      maxSpan: 150,
      lower: lower.valueAsNumber,
      upper: upper.valueAsNumber,
    });
    lower.min = bounds.lowerMin;
    lower.max = bounds.lowerMax;
    upper.min = bounds.upperMin;
    upper.max = bounds.upperMax;
    lower.valueAsNumber = bounds.lower;
    upper.valueAsNumber = bounds.upper;
    scale.style.setProperty('--s2g-range-min-span', bounds.minSpan / span);
    scale.style.setProperty('--s2g-range-lower-min', (bounds.lowerMin - min) / span);
    scale.style.setProperty('--s2g-range-upper-max', (bounds.upperMax - min) / span);
    for (const input of [lower, upper]) {
      const limit = input === lower ? 'lower' : 'upper';
      scale.style.setProperty('--s2g-range-' + limit, (input.valueAsNumber - min) / span);
      const price = '$' + input.value;
      input.previousElementSibling.textContent = price;
      input.setAttribute('aria-valuetext', price);
    }
  }

  scale.addEventListener('input', updateRange);
  updateRange();
</script>
```

- Give the group a legend and each limit a distinct label. Tab visits the lower limit first.
  Use arrows for one step or Home and End for the current limits. By default the values can
  meet. Even then, the two touch targets sit side by side in the same order.
- To mark reference values, place one `data-marks` group between the two labels. Set each
  tick’s `inset-inline-start` to `(point - min) / (max - min) * 100%` on the full scale.
  A tick sits between the thumbs when both values equal that reference. Marks are visual
  only, so explain important values in text too.
- Optionally place one `data-bounds` row after `.s2g-range-scale`. Show the full minimum
  first and maximum second. Set the direction on the fieldset so the row follows the track.
- Set `minSpan` in value units to keep the limits apart. A span of 48 with a step of 5
  requires at least 50. Use `step: 'any'` for an exact minimum without rounding. The span
  cannot exceed the largest reachable interval. Omit it or use zero to allow equal values.
- Set `maxSpan` to limit the distance between the values. With a step of 5, a maximum of
  48 allows at most 45. Use `step: 'any'` to avoid rounding. Omit the maximum to allow the
  full scale. If the rounded maximum is below the effective minimum, the minimum wins.
  Equal spans lock both thumbs, so allow at least one step between spans for adjustment.
- Drag either thumb or tap the track to move the nearer thumb. Keep both inputs in order.
  Pass the same step to both inputs and the helper. Apply the returned bounds to the native
  inputs so moving one thumb leaves the other in place. Keep the full scale separate from
  these changing bounds. The CSS variables express both positions, the outer bounds and
  the effective minimum span as fractions of the full scale.
- For programmatic changes or a form reset, restore the full bounds before setting both
  values, then call `updateRange()`. Set `disabled` on the fieldset to disable both inputs.

## React

```tsx
import { useState } from 'react';
import { RangeSlider } from '@slop2gether/react/range-slider';

export function PriceFilter() {
  const [range, setRange] = useState({ lower: 50, upper: 180 });
  return (
    <RangeSlider
      legend="Nightly price"
      lowerName="minPrice"
      upperName="maxPrice"
      max={250}
      step={5}
      marks={[125]}
      showBounds
      minSpan={50}
      maxSpan={150}
      value={range}
      formatValue={(price) => `$${price}`}
      onValueChange={setRange}
    />
  );
}
```

Keep `min < max` and `min ≤ lower ≤ upper ≤ max`. Align both values to the same step from
`min` (defaults are 0 to 100 in steps of 1). If the pair is too close for `minSpan`, the
slider raises the upper value and moves the lower one down only if necessary to fit.
If the pair exceeds `maxSpan`, the slider lowers the upper value to fit.
Update the controlled pair synchronously in `onValueChange`. Customize “Minimum” and “Maximum”
with `lowerLabel` and `upperLabel`.
Set `readOnly` to prevent edits to both limits without firing `onValueChange`. Both sliders remain
focusable and submit under `lowerName` and `upperName`. Use `aria-disabled="true"` to announce both
limits as unavailable while keeping the same focus and submission behavior. React applies the
attribute to both inputs and prevents edits. Use `disabled` to exclude both from submission.
`formatValue` supplies the visible text and the accessible value for both sliders.
Pass `marks` in the same units as the limits. The marks stay fixed as either thumb moves.
Duplicates and values outside the full scale are ignored. Marks can fall between steps
without changing the step size or snapping either thumb.
With `showBounds`, `formatValue` also formats the fixed `min` and `max` below the track, even when
`minSpan` or `maxSpan` restricts either slider.
The ref and group attributes target the fieldset.
