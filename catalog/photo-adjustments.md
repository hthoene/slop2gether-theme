# PhotoAdjustments

Keep a photo in view while switching between a few numeric tools. Each tool shows its value.
A dot marks changes from neutral, including on inactive tools. Load the base and
`photo-adjustments.css` or the whole theme.

## HTML

Supply a local photo and a unique radio name per editor. This example uses the same range for
both tools. Keep the range, numeric labels, change markers and preview in sync on input.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-photo-adjustments" id="proof">
    <div class="s2g-photo-preview">
      <img src="coast.jpg" alt="Fishing boats at the mouth of a river" />
    </div>
    <div class="s2g-segmented-control" role="radiogroup" aria-label="Photo adjustments">
      <label>
        <input type="radio" name="proof-tool" value="brightness" checked />
        Light <bdi aria-live="polite">0</bdi><i role="img" aria-label="Changed" hidden></i>
      </label>
      <label>
        <input type="radio" name="proof-tool" value="contrast" />
        Contrast <bdi aria-live="polite">0</bdi><i role="img" aria-label="Changed" hidden></i>
      </label>
    </div>
    <div class="s2g-photo-range" role="group" aria-label="Light">
      <button class="s2g-button s2g-icon-button" type="button" aria-label="Decrease">−</button>
      <label class="s2g-slider">
        <span data-marks aria-hidden="true">
          <span style="inline-size: 50%"></span>
          <i style="inset-inline-start: 50%"></i>
        </span>
        <input type="range" min="-100" max="100" value="0" aria-label="Light" />
      </label>
      <button class="s2g-button s2g-icon-button" type="button" aria-label="Increase">+</button>
      <button class="s2g-button s2g-icon-button" type="button" aria-label="Reset">↺</button>
    </div>
  </div>
</div>
<script>
  const proof = document.getElementById('proof');
  const range = proof.querySelector('input[type=range]');
  const fields = proof.querySelectorAll('input[type=radio]');
  const [less, more, reset] = proof.querySelectorAll('button');
  const values = { brightness: 0, contrast: 0 };

  function update() {
    const tool = proof.querySelector('input:checked');
    const value = range.valueAsNumber;
    values[tool.value] = value;
    tool.parentElement.querySelector('bdi').textContent = value;
    tool.parentElement.querySelector('i').hidden = value === 0;
    proof.querySelector('[data-marks] > span').style.inlineSize = (value + 100) / 2 + '%';
    proof.querySelector('img').style.filter =
      'brightness(' + (100 + values.brightness) + '%) contrast(' + (100 + values.contrast) + '%)';
    less.setAttribute('aria-disabled', value === -100);
    more.setAttribute('aria-disabled', value === 100);
    reset.setAttribute('aria-disabled', value === 0);
  }

  for (const field of fields) {
    field.onchange = () => {
      const label = field.value === 'brightness' ? 'Light' : 'Contrast';
      range.setAttribute('aria-label', label);
      proof.querySelector('[role=group]').setAttribute('aria-label', label);
      range.value = values[field.value];
      update();
    };
  }
  less.onclick = () => {
    range.stepDown();
    update();
  };
  more.onclick = () => {
    range.stepUp();
    update();
  };
  reset.onclick = () => {
    range.value = 0;
    update();
  };
  range.oninput = update;
  // The slider reads its own value. The buttons beside it need the live labels.
  range.onfocus = range.onblur = ({ type }) => {
    for (const label of proof.querySelectorAll('[aria-live]')) {
      label.setAttribute('aria-live', type === 'focus' ? 'off' : 'polite');
    }
  };
  update();
</script>
```

## React

```tsx
import { useState } from 'react';
import { PhotoAdjustments } from '@slop2gether/react/photo-adjustments';

export function PrintProof({ src, alt }: { src: string; alt: string }) {
  const [values, setValues] = useState<Record<string, number>>({ light: 0, color: 0 });
  const filter = `brightness(${100 + values.light}%) saturate(${100 + values.color}%)`;
  const limits = { min: -100, max: 100, neutral: 0 };
  return (
    <PhotoAdjustments
      tools={[
        { ...limits, id: 'light', label: 'Light', value: values.light },
        { ...limits, id: 'color', label: 'Color', value: values.color },
      ]}
      onValueChange={(id, value) => setValues({ ...values, [id]: value })}
    >
      <img src={src} alt={alt} style={{ filter }} />
    </PhotoAdjustments>
  );
}
```

- Keep values in the app and apply them to the child image or canvas on every change.
  The first tool starts selected. Give each tool a stable unique `id`, short `label`,
  optional decorative SVG `icon` and optional `formatValue` for units. Choose `min`, `max`,
  `value` and `neutral` on the same positive `step` interval (default 1).
- Arrow keys switch tools in the [SegmentedControl](segmented-control.md). Tab reaches
  decrease, the [Slider](slider.md), increase and reset. Use arrows for steps, Home and End
  for limits. Reset restores only the active tool to the tick mark. Localize `labels.tools`,
  `changed`, `decrease`, `increase` and `reset`.
- Reserve space for the controls below the preview. Set `--s2g-photo-preview-height` to fit
  the available viewport after app chrome and `--s2g-photo-preview-background` for letterboxing.
  Extra tools scroll horizontally. See the [print proof](../examples/gallery/PhotoAdjustments.example.tsx)
  for a reversible original comparison.
