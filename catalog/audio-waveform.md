# AudioWaveform

Seek to a recognizable passage by its shape. Use this in a full player alongside play and
pause controls. For a compact bar while browsing, see [MiniPlayer](mini-player.md).
Load the theme or combine the base with `audio-waveform.css`.

## HTML

```html
<div data-s2g-theme="keynote">
  <label class="s2g-audio-waveform" id="crossing">
    <span data-region aria-hidden="true" style="margin-inline: 25% 25%"></span>
    <span data-peaks aria-hidden="true"></span>
    <input type="range" min="0" max="9" value="3" step="0.1" aria-valuetext="3.0 of 9 seconds" />
    <bdi aria-hidden="true">3.0 s</bdi>
    <span>Position · Loop 2.25–6.75 s</span>
    <bdi aria-hidden="true">9 s</bdi>
  </label>
</div>
<script>
  const wave = document.getElementById('crossing');
  const range = wave.querySelector('input');
  const peaks = wave.querySelector('[data-peaks]');
  for (const amplitude of [0.8, 0.6, 0.3, 0.1, 0.9, 0.8, 0.4, 0.2, 0.1]) {
    const bar = document.createElement('i');
    bar.style.blockSize = amplitude * 100 + '%';
    peaks.append(bar);
  }
  function update() {
    const seconds = range.valueAsNumber.toFixed(1);
    wave.querySelector('bdi').textContent = seconds + ' s';
    range.setAttribute('aria-valuetext', seconds + ' of 9 seconds');
    const count = (range.valueAsNumber / range.max) * peaks.children.length;
    Array.from(peaks.children).forEach((bar, i) => bar.toggleAttribute('data-played', i < count));
  }
  range.addEventListener('input', update);
  update();
</script>
```

Set the media time on `input`. On playback updates set the range value and call `update()`.
For a clip, subtract its start from the media time and add it back when seeking.

## React

```tsx
import { useState } from 'react';
import { AudioWaveform } from '@slop2gether/react/audio-waveform';

export function Crossing() {
  const [seconds, setSeconds] = useState(3);
  return (
    <AudioWaveform
      label="Position · Loop 2.25–6.75 s"
      region={{ start: 2.25, end: 6.75 }}
      duration={9}
      value={seconds}
      step={0.1}
      amplitudes={[0.8, 0.6, 0.3, 0.1, 0.9, 0.8, 0.4, 0.2, 0.1]}
      formatTime={(time) => time.toFixed(1) + ' s'}
      onChange={(event) => setSeconds(event.currentTarget.valueAsNumber)}
    />
  );
}
```

- **Data** — Supply one absolute peak from 0 to 1 per equal time interval across the displayed
  duration. Prepare a small overview (e.g. 80 peaks for a phone) outside the control. Pass an
  empty array or omit `amplitudes` while loading or if decoding fails. The same range stays
  mounted with a plain track. For long recordings use precomputed peaks or keep the plain track.
- **Time** — Use seconds for `duration`, `value` and numeric `step` (default `any`). A missing
  or invalid duration disables seeking. Localize the visible label and use `formatTime` for
  both times, or override `aria-valuetext` for a spoken version. Avoid live announcements
  during playback. See the [player example](../examples/gallery/mobile-audio-player.tsx).
- **Region** — To mark a passage, pass `region` in seconds relative to the displayed clip.
  Only intervals with `0 ≤ start < end ≤ duration` appear. In HTML, set the inline margins
  to the percentages before and after the passage. Show both times in text as well.
  The highlight also works without peaks. The player handles looping, seeking and clearing
  the selection on track changes. See the [loop controls](../examples/gallery/audio-loop.tsx).
- **Input** — Click, tap or drag anywhere on the waveform. Tab focuses the range, arrows
  adjust it and Home or End move to the bounds. Native attributes and the ref target the range.
  Set `--s2g-audio-waveform-height` on a parent to adjust the default 4rem height.
