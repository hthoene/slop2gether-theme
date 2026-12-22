# AudioFade

Set fade-in and fade-out times at the two ends of a recording or sequence. The shaded
area follows linear gain from silence to the track's set volume and back. Use
[AudioMixer](audio-mixer.md) for volume, mute, solo and measured peaks.

## HTML

Load `base.css` and `components/audio-fade.css`. This ten-second recording fades in for
two seconds and out for two. On input, update each [Slider](slider.md) value, accessible
time, fill and maximum. The maximum excludes the opposite fade. Disable a slider when
there is no time left for it. In both shapes, put the upper corners at the end of the
fade-in and the start of the fade-out as percentages of the full length. For a zero
fade, keep the corresponding outer point of the `polyline` at y=0.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-audio-fade" role="group" aria-label="Rain">
    <div>
      <label class="s2g-slider">
        <span>Fade in</span>
        <span aria-hidden="true">2 s</span>
        <span data-marks aria-hidden="true"><span style="inline-size: 25%"></span></span>
        <input type="range" max="8" value="2" aria-label="Fade in Rain" aria-valuetext="2 s" />
      </label>
      <svg aria-hidden="true" viewBox="0 -2 100 36" preserveAspectRatio="none">
        <polygon points="0,32 20,0 80,0 100,32" fill="currentColor" fill-opacity="0.14" />
        <polyline
          points="0,32 20,0 80,0 100,32"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          vector-effect="non-scaling-stroke"
        />
      </svg>
      <label class="s2g-slider">
        <span>Fade out</span>
        <span aria-hidden="true">2 s</span>
        <span data-marks aria-hidden="true"><span style="inline-size: 25%"></span></span>
        <input type="range" max="8" value="2" aria-label="Fade out Rain" aria-valuetext="2 s" />
      </label>
    </div>
  </div>
</div>
```

## React

```tsx
import { useState } from 'react';
import { AudioFade } from '@slop2gether/react/audio-fade';

export function Rain() {
  const [value, setValue] = useState({ fadeIn: 20, fadeOut: 20 });
  return (
    <AudioFade
      label="Rain"
      duration={100}
      value={value}
      onChange={setValue}
      formatValue={(time) => (time / 10).toFixed(1) + ' s'}
    />
  );
}
```

Use whole units throughout, such as frames or tenths of a second. Pass the full `duration`
and optional absolute playhead `position`. The host owns playback. Start a preview partway
through a fade at the corresponding gain. Keep the same curve when previewing a range.
See the [sequence example](../examples/gallery/editing-soundtrack.tsx).

Use `fitAudioFade(value, duration)` for the same effective times in the audio engine. When
a cut shortens the sequence below the sum of both fades, the component scales both times
proportionally, rounding the split to a whole unit. It preserves the requested values
until the next edit. Zero duration disables both controls and hides the curve.

Tab between controls. Use arrows for one unit, Home for zero and End for the available
time, or tap or drag either slider. Translate `labels.fadeIn`, `labels.fadeOut` and
`formatValue`. Use a unique track label. The ref and native attributes target the group.
Set `--s2g-audio-fade-curve` to change the curve and playhead color.
