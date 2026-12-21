# Slider

Use a slider for a bounded numeric setting such as volume. Choose a number input when people
need to type an exact value.

```html
<div data-s2g-theme="keynote">
  <label class="s2g-slider">
    <span>Volume</span>
    <span aria-hidden="true" id="volume-value">70%</span>
    <span data-marks aria-hidden="true">
      <span style="inline-size: 70%"></span>
      <i style="inset-inline-start: 25%"></i>
      <i style="inset-inline-start: 50%"></i>
      <i style="inset-inline-start: 75%"></i>
    </span>
    <input type="range" name="volume" min="0" max="100" step="5" value="70" aria-valuetext="70%" />
    <span data-bounds aria-hidden="true"><bdi>0%</bdi><bdi>100%</bdi></span>
  </label>
</div>
<script>
  const display = document.getElementById('volume-value');
  const volume = display.parentElement.querySelector('input');
  function showVolume() {
    display.parentElement.querySelector('[data-marks] > span').style.inlineSize =
      volume.value + '%';
    display.textContent = volume.value + '%';
    volume.setAttribute('aria-valuetext', display.textContent);
  }
  volume.addEventListener('input', showVolume);
  showVolume();
</script>
```

- Keep the label stable. Hide the changing visual value from assistive technology and use
  `aria-valuetext` for units. For plain numbers, the native value is enough.
- Place `data-marks` before the input for an accent track. Omit the `i` elements for a plain track. Set the fill span’s
  `inline-size` and each tick’s `inset-inline-start` to `(point - min) / (max - min) * 100%`.
  Update the fill with the value. Set direction on the label so marks follow the thumb in RTL.
  Marks are visual only. Explain meaningful values in text too.
- Optionally add `data-bounds` below the track. List the minimum first and the maximum second
  in the same units as the current value. The input already exposes both limits to assistive
  technology. Set the direction on the whole label so the limits follow the track in RTL.
- Update the display on every input and after any programmatic change or form reset.
  Keep values within the bounds and aligned with the step. Defaults are 0 to 100 in steps of 1.
- Tab to focus, use arrow keys to step, or Home and End to reach the limits. Tap the track or
  drag the thumb on touch screens. Set `disabled` to prevent changes and exclude the value
  from form submission.

## React

```tsx
import { useState } from 'react';
import { Slider } from '@slop2gether/react/slider';

export function Volume() {
  const [volume, setVolume] = useState(70);
  return (
    <Slider
      label="Volume"
      name="volume"
      step={5}
      marks={[25, 50, 75]}
      showBounds
      value={volume}
      formatValue={(value) => `${value}%`}
      onChange={(event) => setVolume(event.currentTarget.valueAsNumber)}
    />
  );
}
```

The controlled `Slider` takes a numeric `value`. Update it synchronously in `onChange`.
Set `readOnly` to keep the slider focusable and submit its named value without allowing edits.
The React component blocks adjustments and sets `aria-readonly`. The native `readonly` attribute
alone has no effect on a range input.
Use `aria-disabled="true"` for an unavailable slider that still receives focus and submits its
value. React blocks edits for both `true` and `"true"`. In plain HTML, handle this in script.
React draws the filled track with or without ticks.
Pass `marks` in the same units as `value`. Duplicate and out-of-range marks are ignored.
Marks can fall between steps without changing the step size or snapping the thumb.
`showBounds` displays `min` and `max` below the track (0 and 100 by default).
`formatValue` formats the current value, its `aria-valuetext` and both visible limits. Pass an explicit
`aria-valuetext` when a symbol needs a spoken equivalent. Native props and the ref target the input.
