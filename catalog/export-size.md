# ExportSize

Let someone choose a raster scale and see the resulting width and height before downloading.
Use the source artwork size, independent of display zoom and device pixel ratio. Keep a direct
vector download outside this control. Use [TransformControls](transform-controls.md) to change
the artwork itself.

Load the base and `components/export-size.css`. It includes [SegmentedControl](segmented-control.md).
Use a unique radio name and output ID for each image. Update the output on change and pass the
same integer dimensions to the encoder.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-export-size">
    <div>
      <span>PNG size</span>
      <output id="cover-size" aria-label="PNG size">960 × 1280 px</output>
    </div>
    <div
      class="s2g-segmented-control"
      role="radiogroup"
      aria-label="PNG size"
      aria-describedby="cover-size"
    >
      <label><input type="radio" name="cover" value="1" />1×</label>
      <label><input type="radio" name="cover" value="2" checked />2×</label>
      <label><input type="radio" name="cover" value="4" />4×</label>
    </div>
  </div>
</div>
<script>
  const output = document.getElementById('cover-size');
  output.closest('.s2g-export-size').addEventListener('change', (event) => {
    const scale = Number(event.target.value);
    output.value = `${480 * scale} × ${640 * scale} px`;
  });
</script>
```

```tsx
import { useState } from 'react';
import { ExportSize } from '@slop2gether/react/export-size';

export function CoverSize() {
  const [scale, setScale] = useState(2);
  return <ExportSize label="PNG size" width={480} height={640} scale={scale} onChange={setScale} />;
}
```

Pass positive source dimensions and a controlled `scale` from `scales` (defaults to
`[1, 2, 4]`). Offer a few distinct positive factors within the encoder's limits.
Use `exportPixels(width, height, scale)` from the same module to get the displayed
`{ width, height }` rounded to whole pixels with a minimum of one per side.

Tab focuses the checked option. Arrow keys move and select. Space selects the focused option.
The output announces changes. Set `aria-disabled` while unavailable. Adjust
`--s2g-export-size-gap` to change the space between the readout and choices.
