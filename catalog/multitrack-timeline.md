# MultitrackTimeline

Compare cuts and sound cues on one time axis. Tap or drag on the ruler or any track to seek.
Use the lower rail to move the nearer boundary or drag a handle. The selection applies to every
track. Use [RangeSlider](range-slider.md) for a pair of limits without media.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-multitrack-timeline" role="group" aria-label="Pier cut">
    <dl>
      <div>
        <dt>Playhead</dt>
        <dd>0:03</dd>
      </div>
      <div>
        <dt>In</dt>
        <dd>0:02</dd>
      </div>
      <div>
        <dt>Out</dt>
        <dd>0:06</dd>
      </div>
      <div>
        <dt>Selection</dt>
        <dd>0:04</dd>
      </div>
    </dl>
    <div
      data-scale
      dir="ltr"
      style="--s2g-timeline-position: 0.375; --s2g-timeline-in: 0.25; --s2g-timeline-out: 0.75; --s2g-timeline-step: 0.125"
    >
      <div data-ruler aria-hidden="true">
        <span style="left: 0%">0:00</span><span style="left: 12.5%">0:01</span
        ><span style="left: 25%">0:02</span><span style="left: 37.5%">0:03</span
        ><span style="left: 50%">0:04</span> <span style="left: 62.5%">0:05</span
        ><span style="left: 75%">0:06</span><span style="left: 87.5%">0:07</span
        ><span style="left: 100%">0:08</span>
      </div>
      <div data-track="video" role="group" aria-label="Video V1">
        <span data-name aria-hidden="true">V1</span>
        <span data-clip style="left: 0; width: 100%">
          <bdi>Pier</bdi><span data-time>0:00 – 0:08</span>
        </span>
      </div>
      <div data-track="audio" role="group" aria-label="Audio A1">
        <span data-name aria-hidden="true">A1</span>
        <span data-clip style="left: 25%; width: 75%">
          <bdi>Bell</bdi><span data-time>0:02 – 0:08</span>
        </span>
      </div>
      <span data-selection></span>
      <span data-playhead></span>
      <input
        type="range"
        min="0"
        max="8"
        value="3"
        aria-label="Playhead"
        aria-valuetext="0:03"
        aria-keyshortcuts="I O"
      />
      <div data-range>
        <input type="range" min="0" max="5" value="2" aria-label="In" aria-valuetext="0:02" />
        <input type="range" min="3" max="8" value="6" aria-label="Out" aria-valuetext="0:06" />
      </div>
    </div>
  </div>
</div>
<script>
  const timeline = document.querySelector('.s2g-multitrack-timeline');
  const scale = timeline.querySelector('[data-scale]');
  const [head, lower, upper] = scale.querySelectorAll('input');
  const duration = Number(head.max);
  function update() {
    const values = [head, lower, upper].map((input) => input.valueAsNumber);
    const [bell, setBell] = useState(5);
    const [position, start, end] = values;
    lower.max = end - 1;
    upper.min = start + 1;
    scale.style.setProperty('--s2g-timeline-position', position / duration);
    scale.style.setProperty('--s2g-timeline-in', start / duration);
    scale.style.setProperty('--s2g-timeline-out', end / duration);
    const times = [...values, end - start].map(
      (value) => Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0'),
    );
    timeline.querySelectorAll('dd').forEach((item, index) => (item.textContent = times[index]));
    [head, lower, upper].forEach((input, index) =>
      input.setAttribute('aria-valuetext', times[index]),
    );
  }
  scale.addEventListener('input', update);
  head.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const position = head.valueAsNumber;
    if (event.key.toLowerCase() === 'i' && position < duration) {
      upper.value = Math.max(position + 1, upper.valueAsNumber);
      lower.max = upper.valueAsNumber - 1;
      lower.value = position;
    }
    if (event.key.toLowerCase() === 'o' && position > 0) {
      lower.value = Math.min(position - 1, lower.valueAsNumber);
      upper.min = lower.valueAsNumber + 1;
      upper.value = position;
    }
    update();
  });
</script>
```

Time runs left to right. Give clips a percentage offset and width relative to the whole sequence.
The playhead, In and Out properties are fractions of the duration. Set the step property to one
divided by the duration. Position ruler labels at their percentage offsets. Use
`--s2g-timeline-grid` and `--s2g-timeline-tick` to change the default 12.5% grid and 3.125% ticks.
Keep times short.

Tab moves through the playhead, In and Out. Use arrows for single steps and Home or End
for the limits of each slider. On the playhead, I sets In and O sets Out. A mark past its
opposite moves both to keep at least one step selected. In at the very end and Out at zero
leave the selection unchanged. Keep playback and media loading in the application.

## React

```tsx
import { useState } from 'react';
import { MultitrackTimeline } from '@slop2gether/react/multitrack-timeline';

export function PierCut() {
  const [bell, setBell] = useState(5);
  const [position, setPosition] = useState(3);
  const [selection, setSelection] = useState({ start: 2, end: 6 });
  return (
    <MultitrackTimeline
      label="Pier cut"
      duration={8}
      position={position}
      selection={selection}
      onPositionChange={setPosition}
      onSelectionChange={setSelection}
      tracks={[
        {
          id: 'camera',
          label: 'V1',
          kind: 'video',
          clips: [{ id: 'pier', label: 'Pier', start: 0, end: 8 }],
        },
        {
          id: 'sound',
          label: 'A1',
          kind: 'audio',
          clips: [
            {
              id: 'bell',
              label: 'Bell',
              start: 2,
              end: 2 + bell,
              trim: { label: 'Bell duration', maxDuration: 6, onDurationChange: setBell },
            },
          ],
        },
      ]}
    />
  );
}
```

Supply a positive integer duration. Use whole seconds or pass integer frames with a matching
`formatTime`. Keep position and all intervals within the duration, with start strictly before end.
Use stable IDs and order each track's clips by time. Put overlapping clips on separate tracks.
Use short track names and concise clip labels. A decorative, noninteractive `preview` such as
a waveform can fill the space below the clip label. Translate readouts and track kinds with
`labels`. Adjust `--s2g-timeline-video`, `--s2g-timeline-audio` and `--s2g-timeline-height`
on the root for clip colors and minimum track height.

## Clip duration

Add `trim` only to editable clips. Its right edge is a slider with a translated `label`.
Drag horizontally with a mouse or touch, or tab to the edge and use the arrows for single
steps. Home selects one unit and End selects the inclusive integer `maxDuration`.
`onDurationChange` receives the new length, measured from the clip start. It fires during
the drag. Use integer frames for frame accuracy and offer a [TimecodeField](timecode-field.md)
with `minFrame={1}` for precise entry, especially when adjacent edges are close together.

For a fixed track, limit the length to the next start or the sequence end. For a ripple edit,
recalculate later starts, linked overlays and sequence duration in the same update. Keep the
playhead and In/Out marks in bounds. Unmarked clips keep their usual seek behavior.

For plain HTML, place a focusable `span[data-trim]` immediately after the clip at its end
percentage. Give it slider semantics, a name, minimum, maximum, current length and formatted
value text. Follow it with an aria-hidden `span[data-duration]` showing that text near the edge.
Capture the pointer on press and convert horizontal displacement to units using the original
track width and duration. Apply the same limits and keyboard steps as above.
