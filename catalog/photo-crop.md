# PhotoCrop

Position a photograph behind a rule-of-thirds grid. The shaded area falls outside the crop.
Load the base and `photo-crop.css` or the whole theme. Use the original image dimensions in
pixels. Keep the original file until the user explicitly saves a copy.

## HTML

Serve the theme components at `./components/` and use a local 1200 × 800 photo. This version
uses native ranges for all positioning. Give each editor a unique radio name.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-photo-crop" id="cover">
    <div class="s2g-crop-preview">
      <div class="s2g-crop-frame">
        <img src="coast.jpg" width="1200" height="800" alt="Boats at the river mouth" />
        <span aria-hidden="true"></span>
      </div>
    </div>
    <div class="s2g-crop-actions">
      <button type="button" class="s2g-button">Rotate</button>
      <output dir="ltr"></output>
      <button type="button" class="s2g-button">Reset</button>
    </div>
    <div class="s2g-segmented-control" role="radiogroup" aria-label="Aspect ratio">
      <label><input type="radio" name="cover-ratio" value="0" checked />Original</label>
      <label><input type="radio" name="cover-ratio" value="1" />1:1</label>
      <label><input type="radio" name="cover-ratio" value="0.8" />4:5</label>
    </div>
    <div class="s2g-crop-ranges"></div>
  </div>
</div>
<script type="module">
  import {
    originalCrop,
    photoCropRect,
    photoCropStyles,
    rotatePhotoCrop,
  } from './components/photo-crop.mjs';

  const cover = document.getElementById('cover');
  const frame = cover.querySelector('.s2g-crop-frame');
  const photo = frame.querySelector('img');
  const [rotate, reset] = cover.querySelectorAll('button');
  const options = cover.querySelectorAll('input[type=radio]');
  let value = originalCrop;

  for (const [key, label] of Object.entries({ zoom: 'Zoom', x: 'Horizontal', y: 'Vertical' })) {
    const field = document.createElement('label');
    field.className = 's2g-slider';
    field.innerHTML = `<span>${label}</span><span aria-hidden="true"></span>
      <span data-marks aria-hidden="true"><span></span></span><input type="range" />`;
    const range = field.querySelector('input');
    range.name = key;
    range.min = key === 'zoom' ? 100 : 0;
    range.max = key === 'zoom' ? 400 : 100;
    range.oninput = () => update({ ...value, [key]: range.valueAsNumber });
    cover.querySelector('.s2g-crop-ranges').append(field);
  }

  function update(next) {
    value = next;
    const rect = photoCropRect(1200, 800, value);
    const styles = photoCropStyles(1200, value.rotation, rect);
    Object.assign(frame.style, styles.frame);
    Object.assign(photo.style, styles.image);
    cover.querySelector('output').textContent =
      `${Math.round(rect.width)} × ${Math.round(rect.height)} px · ${value.rotation}°`;
    for (const option of options) option.checked = Number(option.value) === value.ratio;
    for (const range of cover.querySelectorAll('input[type=range]')) {
      const field = range.parentElement;
      range.value = value[range.name];
      range.disabled = (range.name === 'x' && !rect.maxX) || (range.name === 'y' && !rect.maxY);
      range.setAttribute('aria-valuetext', range.value + '%');
      field.children[1].textContent = range.value + '%';
      const progress = (range.value - range.min) / (range.max - range.min);
      field.querySelector('[data-marks] span').style.inlineSize = progress * 100 + '%';
    }
  }

  for (const option of options) {
    option.onchange = () => update({ ...value, ratio: Number(option.value) });
  }
  rotate.onclick = () => update(rotatePhotoCrop(value));
  reset.onclick = () => update(originalCrop);
  update(value);
</script>
```

## React

```tsx
import { useState } from 'react';
import { PhotoCrop, originalCrop, type PhotoCropValue } from '@slop2gether/react/photo-crop';

export function Cover() {
  const [crop, setCrop] = useState<PhotoCropValue>(originalCrop);
  return (
    <PhotoCrop
      src="coast.jpg"
      alt="Boats at the river mouth"
      width={1200}
      height={800}
      value={crop}
      onValueChange={setCrop}
    />
  );
}
```

- Store one `PhotoCropValue` per image. Reset restores `originalCrop`. Rotation advances 90°
  clockwise and keeps the selected output format. Original (ratio 0) follows the turned image.
  Supply `ratios` with unique positive width/height ratios and short labels, e.g.
  `[{ ratio: 3 / 2, label: '3:2' }]`. Original is always available.
- Drag the image or use Tab and the [sliders](slider.md). Arrow keys adjust by one percent.
  Home and End reach the limits. Zoom runs from 100 to 400 percent. At 100 the largest matching
  rectangle fits inside the photo. The x and y values run from 0 to 100 percent of available
  travel, measured from the left and top. Axes without travel are disabled. Arrow keys in the
  [format control](segmented-control.md) switch ratios.
- For export, rotate the source clockwise by `value.rotation` degrees, then use
  `photoCropRect(width, height, value)`. Its x, y, width and height are fractional pixels in
  the rotated image. See the [cover editor](../examples/gallery/PhotoCrop.example.tsx).
- Translate `labels.original`, `ratio`, `rotate`, `reset`, `zoom`, `x` and `y`.
  Customize `--s2g-crop-height`, `--s2g-crop-background` and `--s2g-crop-mask` locally.
