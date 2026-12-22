# TimecodeField

Jump to an exact video frame or check both sides of a cut. Use the same zero-based frame
numbers for the viewer and [MultitrackTimeline](multitrack-timeline.md). For a time of day,
use [TimeField](time-field.md).

## HTML

Load `base.css` and `components/timecode-field.css`. The latter imports
[TextField](text-field.md) and [IconButton](icon-button.md). Use the timecode helpers
from the theme package with a module bundler.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-timecode-field">
    <div dir="ltr">
      <button type="button" class="s2g-button s2g-icon-button" aria-label="Previous frame">
        <span aria-hidden="true">−</span>
      </button>
      <input
        class="s2g-text-field"
        aria-label="Opening title timecode"
        aria-describedby="cue-error"
        inputmode="numeric"
        enterkeyhint="go"
      />
      <button type="button" class="s2g-button s2g-icon-button" aria-label="Next frame">
        <span aria-hidden="true">+</span>
      </button>
    </div>
    <span role="alert" id="cue-error"></span>
  </div>
</div>
<script type="module">
  import { formatTimecode, parseTimecode } from '@slop2gether/theme/components/timecode-field.mjs';

  const field = document.querySelector('.s2g-timecode-field');
  const input = field.querySelector('input');
  const [previous, next] = field.querySelectorAll('button');
  const error = field.querySelector('[role="alert"]');
  let frame = 99;
  function show(value) {
    frame = Math.min(249, Math.max(0, value));
    input.value = formatTimecode(frame, 25);
    input.removeAttribute('aria-invalid');
    error.textContent = '';
    previous.disabled = frame === 0;
    next.disabled = frame === 249;
  }
  function commit(step, blur = false) {
    const target = parseTimecode(input.value, 25);
    if (target !== null && target <= 249) show(target + step);
    else if (blur) show(frame);
    else {
      input.setAttribute('aria-invalid', 'true');
      error.textContent = 'Use HH:MM:SS:FF up to 00:00:09:24 at 25 fps.';
    }
  }
  previous.onclick = () => show(frame - 1);
  next.onclick = () => show(frame + 1);
  input.onfocus = () => input.select();
  input.onblur = () => commit(0, true);
  input.onkeydown = (event) => {
    if (!['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Escape') show(frame);
    else commit(event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0);
  };
  show(frame);
</script>
```

## React

```tsx
import { useState } from 'react';
import { TimecodeField } from '@slop2gether/react/timecode-field';

export function OpeningTitle() {
  const [frame, setFrame] = useState(99);
  return (
    <TimecodeField
      label="Opening title timecode"
      frameRate={25}
      frame={frame}
      maxFrame={249}
      onFrameChange={setFrame}
    />
  );
}
```

Pass the inclusive `maxFrame` (frame count minus one) and a whole `frame` from zero through
that limit. For clip durations, set the optional inclusive `minFrame` to 1 to exclude zero.
Use a constant integer `frameRate` from 1 to 100 and durations up to 100 hours.
Fractional rates and drop-frame codes are unsupported. Invalid configuration throws a RangeError.
Native div props and the ref target the wrapper. Pause playback on focus and seek in
`onFrameChange`. Translate the input `label` and `labels.previous`, `labels.next`, `labels.invalid`.

## Behavior

- Enter hours, minutes, seconds and frames as HH:MM:SS:FF or up to eight digits aligned
  from the right. At 25 fps, `400` selects 00:00:04:00, frame 100.
- Enter or blur commits a valid value. Enter flags invalid or out-of-range input without
  seeking. Escape or leaving an invalid field restores the current frame.
- Use Up or Down to advance or go back one frame, or use the adjacent buttons.
  Left and Right move the caret.
- Both packages expose `formatTimecode(frame, frameRate)` and `parseTimecode(text, frameRate)`.
  Parsing returns a frame number or `null` for invalid syntax or units. Check the sequence
  length separately.
