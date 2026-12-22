# KeyframeEditor

Set a numeric property at specific frames. The curve shows the value over time and acts as a
clip scrubber. Use a [Slider](slider.md) alone for a constant value, or a
[MultitrackTimeline](multitrack-timeline.md) to navigate a whole sequence.

## HTML

Load `base.css` and `components/keyframe-editor.css`. The curve runs left to right. Map the
first and last frames to 0 and 100 on the horizontal axis, the maximum and minimum values to
0 and 100 on the vertical axis. Hold the nearest value outside the keys. Draw one diamond per
key and extend the line to both ends. Synchronize both ranges, labels, fill, curve and
button states on input. Guard disabled actions in the click handlers.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-keyframe-editor" role="group" aria-label="Opacity">
    <div data-curve dir="ltr">
      <div aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline points="0,100 100,0" vector-effect="non-scaling-stroke" />
        </svg>
        <i style="left: 0%; top: 100%"></i>
        <i style="left: 100%; top: 0%"></i>
      </div>
      <input type="range" min="0" max="24" value="12" aria-label="Clip position" />
    </div>
    <div data-controls>
      <label class="s2g-slider">
        <span>Opacity</span>
        <span aria-hidden="true">50%</span>
        <span data-marks aria-hidden="true"><span style="inline-size: 50%"></span></span>
        <input type="range" value="50" aria-valuetext="50%" />
      </label>
      <div>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Previous keyframe">
          <span aria-hidden="true">‹</span>
        </button>
        <button type="button" class="s2g-button">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="m12 3 9 9-9 9-9-9Z" />
          </svg>
          Add keyframe
        </button>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Next keyframe">
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  </div>
</div>
```

## React

```tsx
import { useState } from 'react';
import {
  KeyframeEditor,
  keyframeValue,
  type KeyframeTrack,
} from '@slop2gether/react/keyframe-editor';

export function OpeningTitle() {
  const [frame, seek] = useState(12);
  const [track, setTrack] = useState<KeyframeTrack>({
    base: 100,
    keyframes: [
      { frame: 0, value: 0 },
      { frame: 24, value: 100 },
    ],
  });
  return (
    <>
      <h2 style={{ opacity: keyframeValue(track, frame) / 100 }}>Low tide</h2>
      <KeyframeEditor
        label="Opacity"
        track={track}
        duration={48}
        min={0}
        max={100}
        frame={frame}
        onSeek={seek}
        onChange={setTrack}
        formatValue={(value) => Number(value.toFixed(1)) + '%'}
      />
    </>
  );
}
```

Pass a positive integer duration in frames and a zero-based frame below that duration.
Supply unique keyframes in increasing order and finite values between `min` and `max`.
`step` defaults to 1 and applies only to slider edits. Use `keyframeValue(track, frame)`
for both playback and seeking. It interpolates linearly without rounding. Round only in
`formatValue`. Use `formatFrame` for spoken timecodes.

With no keys, the slider edits `base`. Add keyframe stores the current value. Once a key
exists, moving the slider adds or updates a key at the playhead. Remove keyframe deletes
the current key and removing the last restores the base. `onChange` receives the new track
and `add`, `adjust` (slider) or `remove`. Group each drag into one undo step.
Keep keys relative to their clip. At a cut, sample a crossing segment on both retained
edges before discarding out-of-range keys. Rebase the second clip to frame zero.

Drag or tap the curve to seek. Tab to either range and use arrows, Home or End. Activate
previous and next with Enter or Space to reach even adjacent keys. Disable unavailable
directions with `aria-disabled`. At a key, fill the diamond and change the action to
Remove keyframe. Translate `labels` (`position`, `previous`, `next`, `add`, `remove`).
The ref and native attributes target the group. Override `--s2g-keyframe-color` for the line
and diamonds. Keep playback user initiated and pause it for edits.
