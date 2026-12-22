# MultitrackTimeline

Compare cuts and sound cues on one time axis. Tap or drag on the ruler or a read-only track to seek.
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
      <span data-marker aria-hidden="true" style="left: 25%"></span>
      <span data-marker aria-hidden="true" style="left: 75%"></span>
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
    <div data-markers role="group" aria-label="Markers">
      <button type="button" value="2"><span dir="ltr">0:02</span><bdi>First chime</bdi></button>
      <button type="button" value="6"><span dir="ltr">0:06</span><bdi>Boat departs</bdi></button>
    </div>
  </div>
</div>
<script>
  const timeline = document.querySelector('.s2g-multitrack-timeline');
  const scale = timeline.querySelector('[data-scale]');
  const [head, lower, upper] = scale.querySelectorAll('input');
  const duration = Number(head.max);
  const markers = timeline.querySelectorAll('[data-markers] button');
  function update() {
    const values = [head, lower, upper].map((input) => input.valueAsNumber);
    markers.forEach((button) => {
      if (button.value === head.value) button.setAttribute('aria-current', 'time');
      else button.removeAttribute('aria-current');
    });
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
  markers.forEach((button) => {
    button.addEventListener('click', () => {
      head.value = button.value;
      update();
    });
  });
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
  const [shots, setShots] = useState(['Pier', 'Bow', 'Wake', 'Stern']);
  const [selectedIds, onSelectionChange] = useState(['Bow']);
  const [position, setPosition] = useState(3);
  const [selection, setSelection] = useState({ start: 2, end: 6 });
  return (
    <MultitrackTimeline
      label="Pier cut"
      zoomable
      duration={8}
      position={position}
      selection={selection}
      onPositionChange={setPosition}
      onSelectionChange={setSelection}
      markers={[
        { id: 'bell', label: 'First chime', position: 2 },
        { id: 'boat', label: 'Boat departs', position: 6 },
      ]}
      tracks={[
        {
          id: 'camera',
          label: 'V1',
          kind: 'video',
          clips: shots.map((id, i) => ({ id, label: id, start: i * 2, end: i * 2 + 2 })),
          reorder: { selectedIds, onSelectionChange, onMove: setShots },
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
a waveform can fill the space below the clip label. Use `kind: 'captions'` for subtitles. Map each
[CaptionEditor](caption-editor.md) cue to a clip with its text as the label.
Translate readouts and track kinds with `labels`. Adjust `--s2g-timeline-video`,
`--s2g-timeline-audio`, `--s2g-timeline-captions` and `--s2g-timeline-height`
on the root for clip colors and minimum track height.

## Zoom and navigation

Enable `zoomable` for a scroll bar, zoom buttons and a one-step return to the whole sequence.
Use + or − to center the view on the playhead, keeping the view inside the sequence.
Zoom in down to four units to separate adjacent frames. Drag or tap the scroll bar to pan,
or focus it and use arrows for single steps and Home or End for the first or last window.
Fit restores the full view. Translate the controls with `labels.zoomIn`, `zoomOut`, `pan` and `fit`.

The view stays local to the timeline. Panning and zooming preserve the playhead, selection,
clip lengths and edit history. Marker jumps and playback bring an offscreen playhead into view.
Keep all callbacks and time values in absolute sequence units. For plain HTML, keep the native
sliders on the full axis and project a time onto the visible ruler as
`100 * (time - offset) / visibleDuration` percent. Clip the result at the viewport edges.

## Named markers

Pass optional `markers` in chronological order. Each `TimelineMarker` has a stable `id`, a
descriptive `label` and an integer `position` in the same units as the playhead. For a video
with frame counts, mark frames from zero through `duration - 1`. Translate the button group
with `labels.markers`.

Diamonds show the positions on the ruler. Use the separate time and name buttons to jump
even when two marks are only one frame apart. Tap or use Tab and Enter or Space. This calls
`onPositionChange` without changing the selection. The matching button has `aria-current="time"`.

Keep names and edit history in the application. For markers that follow footage, store offsets
within each clip and add its start for display. On split, move markers at or after the cut to
the second clip and subtract the split offset. Restore removed frames and their markers together
on undo.

## Moving clips

Set `reorder` on a continuous track with adjacent clips. Keep `selectedIds` separate from the
In/Out range. The track's Select menu lists numbered clips so repeated labels and short clips
remain accessible. Toggle a clip with a tap, Enter or Space. Escape closes the menu.

Drag an outlined clip to a visible cut. The line and time show the original cut before the move.
Release outside the track vertically or press Escape to cancel. A tap still seeks. Use the Move
menu to choose a cut anywhere in the sequence, including outside the zoomed view. Localize the
controls with `reorder.labels.select`, `move(count)`, `before` and `end`.

`onSelectionChange` receives the checked IDs. A move calls `onMove` once with the complete new
ID order. Selected clips form one block in their original sequence order. Unchanged orders emit
nothing. Recompute starts from preserved lengths, update linked titles and clip-relative markers,
and save the entire change as one undo step. Keep the playhead on the same frame of its clip.

For plain HTML, mark selected clips with `data-movable`. Capture the pointer on press and snap
to the nearest visible cut. Place `data-cut` and `data-destination` spans inside the track at that
percentage, clamping the time label to the track. Offer equivalent [ActionMenu](action-menu.md)
controls in `data-reorder` alongside zoom in `data-tools`.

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
