# FillStrokeControls

Place two [ColorSwatches](color-swatches.md) palettes beside the selected shape. The first
option in each row clears that paint. Keep at least one paint visible. Disable the
[Slider](slider.md) when there is no stroke and retain its width for the next stroke.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-fill-stroke-controls" role="group" aria-label="Disc">
    <div>
      <strong>Fill</strong>
      <div class="s2g-color-swatches" role="group" aria-label="Fill">
        <button type="button" class="s2g-button" aria-pressed="false" value="none">
          <span aria-hidden="true"></span>
          None
        </button>
        <button type="button" class="s2g-button" aria-pressed="true" value="#243cce">
          <span aria-hidden="true" style="background-color: #243cce">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 8l3 3 7-7" />
            </svg>
          </span>
          Sky
        </button>
        <button type="button" class="s2g-button" aria-pressed="false" value="#ffde42">
          <span aria-hidden="true" style="background-color: #ffde42"></span>
          Sun
        </button>
      </div>
    </div>
    <div>
      <strong>Stroke</strong>
      <div class="s2g-color-swatches" role="group" aria-label="Stroke">
        <button type="button" class="s2g-button" aria-pressed="false" value="none">
          <span aria-hidden="true"></span>
          None
        </button>
        <button type="button" class="s2g-button" aria-pressed="false" value="#243cce">
          <span aria-hidden="true" style="background-color: #243cce"></span>
          Sky
        </button>
        <button type="button" class="s2g-button" aria-pressed="true" value="#ffde42">
          <span aria-hidden="true" style="background-color: #ffde42">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 8l3 3 7-7" />
            </svg>
          </span>
          Sun
        </button>
      </div>
    </div>
    <label class="s2g-slider">
      <span>Stroke width</span>
      <span aria-hidden="true">4 px</span>
      <input type="range" min="1" max="24" value="4" aria-valuetext="4 px" />
    </label>
  </div>
  <svg viewBox="0 0 160 160" role="img" aria-label="Disc preview" width="160">
    <circle id="disc" cx="80" cy="80" r="60" fill="#243cce" stroke="#ffde42" stroke-width="4" />
  </svg>
</div>
<script>
  const panel = document.querySelector('.s2g-fill-stroke-controls');
  const disc = document.getElementById('disc');
  const rows = panel.querySelectorAll('.s2g-color-swatches');
  const width = panel.querySelector('input');
  rows.forEach((row, index) => {
    row.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      row.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      button.querySelector('span').append(row.querySelector('svg'));
      disc.setAttribute(index ? 'stroke' : 'fill', button.value);
      rows[1 - index].firstElementChild.disabled = button.value === 'none';
      width.disabled = disc.getAttribute('stroke') === 'none';
    });
  });
  width.addEventListener('input', () => {
    const text = width.value + ' px';
    width.previousElementSibling.textContent = text;
    width.setAttribute('aria-valuetext', text);
    disc.setAttribute('stroke-width', width.value);
  });
</script>
```

Tab to each swatch and use Space or Enter to apply it. Drag, tap or use arrow keys to change
width. Home and End reach the limits. Use `--s2g-fill-stroke-controls-gap` between groups
and `--s2g-color-swatches-width` to fit ink names.

## React

```tsx
import { useState } from 'react';
import { FillStrokeControls, type ShapePaint } from '@slop2gether/react/fill-stroke-controls';

const inks = [
  { id: 'sky', label: 'Sky', color: '#243cce' },
  { id: 'sun', label: 'Sun', color: '#ffde42' },
];

export function DiscControls() {
  const [paint, setPaint] = useState<ShapePaint>({ fill: 'sky', stroke: 'sun', strokeWidth: 4 });
  return <FillStrokeControls aria-label="Disc" items={inks} value={paint} onChange={setPaint} />;
}
```

Use unique nonempty ink IDs in `items`. Store those IDs in `fill` and `stroke`, with `null`
for an absent paint. Resolve IDs against the document palette at render time. Supply a
positive `strokeWidth` within `range` (defaults to 1–24 in steps of 1). Customize `formatWidth`
for units and `labels` for `fill`, `stroke`, `none` and `strokeWidth`.

`onChange` receives the next paint and the changed property. Group consecutive width changes
during a drag into one undo step. Use `disabled` for a locked shape. Native attributes and the
ref target the outer group.
