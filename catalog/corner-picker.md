# CornerPicker

Mark the boundary of a flat document in a photograph before correcting its perspective.
Use [PhotoCrop](photo-crop.md) for a rectangular crop with rotation and zoom.

## HTML

Load `base.css` and `components/corner-picker.css`. Render the full image without letterboxing.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-corner-picker" role="group" aria-label="Receipt corners">
    <div data-image>
      <img src="/receipt.jpg" alt="Repair receipt on a cutting mat" />
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path fill-rule="evenodd" d="M0 0H100V100H0Z M19,6 90,15 84,95 6,83Z" />
        <polygon points="19,6 90,15 84,95 6,83" />
        <polygon points="19,6 90,15 84,95 6,83" />
      </svg>
      <button
        type="button"
        aria-label="Top left"
        aria-pressed="true"
        style="left:19%;top:6%"
      ></button>
      <button
        type="button"
        aria-label="Top right"
        aria-pressed="false"
        style="left:90%;top:15%"
      ></button>
      <button
        type="button"
        aria-label="Bottom right"
        aria-pressed="false"
        style="left:84%;top:95%"
      ></button>
      <button
        type="button"
        aria-label="Bottom left"
        aria-pressed="false"
        style="left:6%;top:83%"
      ></button>
    </div>
    <div data-controls>
      <output>Top left <span dir="ltr">X 19.0% · Y 6.0%</span></output>
      <div dir="ltr">
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move left">
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move right">
          <span aria-hidden="true">→</span>
        </button>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move up">
          <span aria-hidden="true">↑</span>
        </button>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move down">
          <span aria-hidden="true">↓</span>
        </button>
      </div>
    </div>
  </div>
</div>
```

Select a corner on focus or activation. Capture the primary pointer on the handle and add the
drag distance as a percentage of the rendered frame to its starting coordinates. Clamp each
axis to 0–100. Keep the last valid selection if an edge crosses another or a corner collapses.
Explain rejected moves in an alert. Update the cutout, both outlines, handles, pressed state
and output together. Guard actions at image edges and mark them `aria-disabled`.

## React

```tsx
import { useState } from 'react';
import { CornerPicker, type PageCorners } from '@slop2gether/react/corner-picker';

export function Receipt() {
  const [corners, setCorners] = useState<PageCorners>([
    { x: 19, y: 6 },
    { x: 90, y: 15 },
    { x: 84, y: 95 },
    { x: 6, y: 83 },
  ]);
  return (
    <CornerPicker label="Receipt corners" value={corners} onChange={setCorners}>
      <img src="/receipt.jpg" alt="Repair receipt on a cutting mat" />
    </CornerPicker>
  );
}
```

Pass a single noninteractive image, canvas or SVG. Supply four percentage pairs clockwise
from top left, measured from the top left of the photo. Validate saved coordinates with
`isValidPage` before mounting. Each edge must span at least 10 percentage points in this
coordinate space. Each consecutive triple must turn clockwise with a cross product of at
least 25 to exclude nearly flat corners. The app owns the original and the output dimensions.
See the [scanner example](../examples/gallery/mobile-document-scanner.tsx) for a reversible
preview using the known paper ratio for the sample and an estimate from the edges for local photos.

Tab to a handle or tap it. Use the arrow buttons for one percentage point or the keyboard
arrows for tenths (Shift for whole points). Translate `label` and override `labels`
(`topLeft`, `topRight`, `bottomRight`, `bottomLeft`, `left`, `right`, `up`, `down`, `invalid`).
The ref and native attributes target the group. Set `--s2g-corner-mask` to adjust the shade
outside the selection.
