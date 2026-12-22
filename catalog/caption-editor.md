# CaptionEditor

Use a caption editor beside a preview to write timed subtitles. Keep the playhead and the
[MultitrackTimeline](multitrack-timeline.md) in sync with the same sequence of whole frames.
Use a separate track for titles that can appear alongside speech.

## HTML

Load `base.css` and `components/caption-editor.css`. Render a button per cue with its start
time and full text. Seek to its first frame on activation. Set `aria-current="time"` only on
the cue visible at the playhead. Show its text and both [TimecodeField](timecode-field.md)
controls together. Wire their step buttons and validation as in that component.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-caption-editor" role="group" aria-label="Captions">
    <button class="s2g-button" type="button">Add at 00:00:02:10</button>
    <ol role="list">
      <li>
        <button type="button" aria-current="time">
          <span dir="ltr">00:00:00:00</span>
          <bdi>Roll the ink out thinly.</bdi>
        </button>
      </li>
    </ol>
    <div>
      <label
        >Caption text<textarea class="s2g-textarea" rows="2">Roll the ink out thinly.</textarea>
      </label>
      <div>
        <span>Start</span>
        <div class="s2g-timecode-field">
          <div dir="ltr">
            <button
              type="button"
              class="s2g-button s2g-icon-button"
              aria-label="Previous frame"
              disabled
            >
              −
            </button>
            <input class="s2g-text-field" aria-label="Start" value="00:00:00:00" />
            <button type="button" class="s2g-button s2g-icon-button" aria-label="Next frame">
              +
            </button>
          </div>
          <span role="alert"></span>
        </div>
      </div>
      <div>
        <span>End (exclusive)</span>
        <div class="s2g-timecode-field">
          <div dir="ltr">
            <button type="button" class="s2g-button s2g-icon-button" aria-label="Previous frame">
              −
            </button>
            <input class="s2g-text-field" aria-label="End (exclusive)" value="00:00:02:10" />
            <button type="button" class="s2g-button s2g-icon-button" aria-label="Next frame">
              +
            </button>
          </div>
          <span role="alert"></span>
        </div>
      </div>
      <button class="s2g-button" type="button">Remove caption</button>
    </div>
  </div>
</div>
```

## React

```tsx
import { useRef, useState } from 'react';
import { CaptionEditor, type CaptionCue } from '@slop2gether/react/caption-editor';
import { Stack } from '@slop2gether/react/stack';
import { TimecodeField } from '@slop2gether/react/timecode-field';

export function PrintingLesson() {
  const serial = useRef(2);
  const [position, seek] = useState(0);
  const [cues, setCues] = useState<CaptionCue[]>([
    { id: '0', start: 0, end: 60, text: 'Roll the ink out thinly.' },
    { id: '1', start: 120, end: 200, text: 'Listen for a soft hiss.' },
  ]);

  return (
    <Stack>
      <strong>Inking the block · 25 fps</strong>
      <TimecodeField
        label="Playhead"
        frame={position}
        frameRate={25}
        maxFrame={249}
        onFrameChange={seek}
      />
      <CaptionEditor
        cues={cues}
        duration={250}
        position={position}
        frameRate={25}
        onSeek={seek}
        onAdd={(start, end) => {
          const cue = { id: String(serial.current++), start, end, text: '' };
          setCues([...cues, cue].sort((a, b) => a.start - b.start));
          seek(start);
        }}
        onChange={(cue, field) => {
          setCues(cues.map((item) => (item.id === cue.id ? cue : item)));
          if (field !== 'text') seek(field === 'start' ? cue.start : cue.end - 1);
        }}
        onRemove={(id) => setCues(cues.filter((item) => item.id !== id))}
      />
    </Stack>
  );
}
```

Pass sorted, non-overlapping `cues` with stable IDs. Include the start frame and exclude
the end, so adjacent cues never share a frame. Keep `position` below `duration` and both
within the timecode range. Optional sorted `cuts` constrain each cue to a single shot.
Split existing cues at those boundaries before rendering.

Add starts at the first free frame at or after the playhead and proposes two seconds,
limited by the next cue, cut or sequence end. Disable it when there is no space left.
Insert the empty cue and seek to it synchronously so typing can begin immediately.
During playback pause on focus. Keep changes in the host, including empty drafts.
Seek inside the changed interval when adjusting timing. Offer undo for removal.

Tab through controls and use Enter or Space on buttons. In time fields press Enter to
commit, Escape to revert or ↑ and ↓ to step. Translate labels with `labels`, including
`labels.timecode` for the step buttons and errors. Set `--s2g-caption-list-height` to
limit the scrollable list. The ref and native attributes target the outer group.
