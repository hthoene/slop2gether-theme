# TransformControls

Use for precision edits beside a canvas. X and Y locate the selection center in document
pixels from the top left, increasing right and down. Both dimensions scale together around
that center. Positive angles turn clockwise in degrees. Keep the same pivot for a group.

Load the base and `components/transform-controls.css`. It includes [NumberField](number-field.md).
This compact HTML example uses native numeric inputs. For touch, use the NumberField buttons
and stepping behavior with distinct accessible names for each axis.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-transform-controls" role="group" aria-label="Satellite" aria-describedby="pivot">
    <span id="pivot">Center from top left · Linked dimensions</span>
    <div>
      <label for="cx">X (px)</label>
      <input class="s2g-text-field" id="cx" type="number" step="0.01" value="168" required />
    </div>
    <div>
      <label for="cy">Y (px)</label>
      <input class="s2g-text-field" id="cy" type="number" step="0.01" value="90" required />
    </div>
    <div>
      <label for="w">Width (px)</label>
      <input class="s2g-text-field" id="w" type="number" step="0.01" min="1" value="144" required />
    </div>
    <div>
      <label for="h">Height (px)</label>
      <input
        class="s2g-text-field"
        id="h"
        type="number"
        step="0.01"
        min="0.45"
        value="64"
        required
      />
    </div>
    <div>
      <label for="turn">Angle (°)</label>
      <input class="s2g-text-field" id="turn" type="number" step="0.01" value="-24" required />
    </div>
  </div>
</div>
<script>
  const panel = document.querySelector('.s2g-transform-controls');
  const width = panel.querySelector('#w');
  const height = panel.querySelector('#h');
  const ratio = width.valueAsNumber / height.valueAsNumber;
  panel.addEventListener('change', ({ target }) => {
    if (!target.reportValidity()) return;
    if (target === width) height.value = (width.valueAsNumber / ratio).toFixed(2);
    if (target === height) width.value = (height.valueAsNumber * ratio).toFixed(2);
  });
</script>
```

## React

```tsx
import { useState } from 'react';
import { TransformControls } from '@slop2gether/react/transform-controls';
import type { SelectionBox } from '@slop2gether/react/selection-frame';

export function Satellite() {
  const [box, setBox] = useState<SelectionBox>({
    x: 96,
    y: 58,
    width: 144,
    height: 64,
    angle: -24,
  });
  return <TransformControls bounds={box} minWidth={18} maxWidth={336} onChange={setBox} />;
}
```

Share `bounds` and width limits with [SelectionFrame](selection-frame.md). The box stores
the top left **before rotation**. Supply positive dimensions and an angle (defaults to zero).
Pass the frame preview while dragging. Commit one undo step per `onChange`. Use `disabled`
for locked selections and key the panel by selection identity when switching objects.

Enter or blur commits valid input. Escape discards the draft. The buttons step immediately.
Values display and step in hundredths. Keep full precision in the document. Height limits
follow the aspect ratio and `minWidth` (default 1) and `maxWidth` (default unbounded).
Customize `labels` for `group`, `hint`, `x`, `y`, `width`, `height`, `angle`, `increase` and
`decrease`. Include units in field labels. Use `--s2g-transform-controls-gap` for row spacing.
