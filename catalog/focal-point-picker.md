# FocalPointPicker

Choose the detail to keep in view while scaling an image. Show the full source in the picker
and the result beside it. Use [KeyframeEditor](keyframe-editor.md) to animate scale.
For temporary inspection with pan and zoom, use [ZoomableCanvas](zoomable-canvas.md).

## HTML

Load `base.css` and `components/focal-point-picker.css`. Keep the image free of padding,
borders and letterboxing. Render the marker over the same frame used for the preview.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-focal-point-picker" role="group" aria-label="Detail">
    <div data-image aria-hidden="true">
      <img src="/prints/harbour.jpg" alt="" />
      <i style="left: 25%; top: 50%"></i>
    </div>
    <div data-controls>
      <div>
        <strong>Detail</strong>
        <button type="button" class="s2g-button">Center</button>
      </div>
      <div dir="ltr">
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move left">
          <span aria-hidden="true">←</span>
        </button>
        <output>X 25%</output>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move right">
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <div dir="ltr">
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move up">
          <span aria-hidden="true">↑</span>
        </button>
        <output>Y 50%</output>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Move down">
          <span aria-hidden="true">↓</span>
        </button>
      </div>
    </div>
  </div>
</div>
```

On primary pointer down, capture the pointer and calculate each percentage from its distance
from the left or top edge divided by the rendered width or height. Repeat on captured moves.
Round and clamp to 0–100. Update the marker, outputs, preview and `aria-disabled` together.
Guard actions at the edges and Center when already centered.

## React

```tsx
import { useState } from 'react';
import { FocalPointPicker } from '@slop2gether/react/focal-point-picker';

export function PrintDetail() {
  const [point, setPoint] = useState({ x: 50, y: 50 });
  const transformOrigin = point.x + '% ' + point.y + '%';
  return (
    <>
      <div style={{ overflow: 'hidden' }}>
        <img
          src="/prints/harbour.jpg"
          alt="Fishing boats by the harbour wall"
          style={{ display: 'block', width: '100%', scale: '2', transformOrigin }}
        />
      </div>
      <FocalPointPicker label="Detail" value={point} onChange={setPoint}>
        <img src="/prints/harbour.jpg" alt="" />
      </FocalPointPicker>
    </>
  );
}
```

Pass a single noninteractive image, SVG or framed element as the child. Describe the subject in
the preview. Supply integer percentages for `value` and store the new pair from `onChange`.
Keep the source frame and preview at the same aspect ratio and scale only the artwork by
at least 100%. The target stays fixed even at a corner. Keep captions outside the transform.

Tap, click or drag on the source. Tab to any control and use the arrow keys or activate a
direction button to move one percentage point. Center restores both axes to 50%. Group a
drag into one undo step. Translate `label` and `labels` (`center`, `left`, `right`, `up`, `down`).
The ref and native attributes target the group. Override `--s2g-focal-point-size` to resize
the marker.
