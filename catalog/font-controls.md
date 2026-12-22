# FontControls

Use this group of [sliders](slider.md) to tune type against a live preview. Keep the text
visible while editing, even when the canvas and inspector stack on a phone.

```html
<div data-s2g-theme="daylight">
  <p id="concert-title" style="font-size: 40px; font-weight: 700; letter-spacing: 1px">Coda</p>
  <div class="s2g-font-controls" role="group" aria-label="Concert title">
    <label class="s2g-slider">
      <span>Font size</span><span aria-hidden="true">40 px</span>
      <span data-marks aria-hidden="true"><span style="inline-size: 50%"></span></span>
      <input type="range" name="fontSize" min="16" max="64" value="40" aria-valuetext="40 px" />
    </label>
    <label class="s2g-slider">
      <span>Weight</span><span aria-hidden="true">700</span>
      <span data-marks aria-hidden="true"><span style="inline-size: 71.43%"></span></span>
      <input type="range" name="fontWeight" min="200" max="900" step="100" value="700" />
    </label>
    <label class="s2g-slider">
      <span>Letter spacing</span><span aria-hidden="true">1 px</span>
      <span data-marks aria-hidden="true"><span style="inline-size: 30%"></span></span>
      <input
        type="range"
        name="letterSpacing"
        min="-2"
        max="8"
        step="0.5"
        value="1"
        aria-valuetext="1 px"
      />
    </label>
  </div>
</div>
<script>
  const title = document.getElementById('concert-title');
  title.nextElementSibling.addEventListener('input', ({ target }) => {
    const { name, value, min, max, parentElement } = target;
    const unit = name === 'fontWeight' ? '' : 'px';
    title.style[name] = value + unit;
    const display = (value + ' ' + unit).trim();
    parentElement.children[1].textContent = display;
    target.setAttribute('aria-valuetext', display);
    parentElement.querySelector('[data-marks] > span').style.inlineSize =
      ((value - min) / (max - min)) * 100 + '%';
  });
</script>
```

Tab between controls. Arrow keys move one step, Home and End reach the limits.
Tap or drag to preview continuously. Group changes from a single drag into one undo step.
Disable all three inputs when the layer is locked.

## React

```tsx
import { useState } from 'react';
import { FontControls } from '@slop2gether/react/font-controls';

export function ConcertTitle() {
  const [font, setFont] = useState({ fontSize: 40, fontWeight: 700, letterSpacing: 1 });
  return (
    <>
      <p style={font}>Coda</p>
      <FontControls
        aria-label="Concert title"
        value={font}
        ranges={{ fontSize: { min: 16, max: 64, step: 1 } }}
        onChange={setFont}
      />
    </>
  );
}
```

Pass a controlled `FontSettings` value. `onChange` receives the updated settings and the
changed property name. Apply the numbers as React text styles or SVG text attributes.
Use `labels` and `ranges` keyed by property to customize individual controls. Match the
font's available weights and supply values within the limits on a valid step.

| Property      | Minimum | Maximum |   Step |
| ------------- | ------: | ------: | -----: |
| fontSize      |    8 px |   96 px |   1 px |
| fontWeight    |     200 |     900 |    100 |
| letterSpacing |   -2 px |    8 px | 0.5 px |

`disabled` locks every slider. The ref and native attributes target the group.
