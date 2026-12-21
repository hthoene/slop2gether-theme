# RangeSlider

Choose two inclusive limits on one numeric scale. Use [Slider](slider.md) for a single value.
Load the base and `components/range-slider.css`, which includes Slider and FormGroup.

```html
<div data-s2g-theme="keynote">
  <fieldset class="s2g-form-group s2g-range-slider">
    <legend>Nightly price</legend>
    <div class="s2g-range-scale" id="price" style="--s2g-range-lower: 0.2; --s2g-range-upper: 0.72">
      <label class="s2g-slider">
        <span>Minimum</span>
        <span aria-hidden="true">$50</span>
        <input type="range" name="minPrice" min="0" max="180" step="5" value="50" />
      </label>
      <label class="s2g-slider">
        <span>Maximum</span>
        <span aria-hidden="true">$180</span>
        <input type="range" name="maxPrice" min="50" max="250" step="5" value="180" />
      </label>
    </div>
  </fieldset>
</div>
<script>
  const scale = document.getElementById('price');
  const [lower, upper] = scale.querySelectorAll('input');

  function updateRange() {
    lower.max = upper.value;
    upper.min = lower.value;
    const min = Number(lower.min);
    const span = Number(upper.max) - min;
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
  Use arrows for one step or Home and End for the current limits. Each thumb stops at its
  neighbor. Even at equal values, the two touch targets sit side by side in the same order.
- Drag either thumb or tap the track to move the nearer thumb. Keep both inputs in order.
  The lower input's maximum and the upper input's minimum follow the other value. The two
  CSS variables express the chosen positions as fractions of the full scale.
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
      value={range}
      formatValue={(price) => `$${price}`}
      onValueChange={setRange}
    />
  );
}
```

Keep `min < max` and `min ≤ lower ≤ upper ≤ max`. Align both values to the same step from
`min` (defaults are 0 to 100 in steps of 1). Update the controlled pair synchronously in
`onValueChange`. Customize “Minimum” and “Maximum” with `lowerLabel` and `upperLabel`.
`formatValue` supplies the visible text and the accessible value for both sliders.
The ref and group attributes target the fieldset.
