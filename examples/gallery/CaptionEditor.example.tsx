import { useRef, useState } from 'react';
import { CaptionEditor, Stack, TimecodeField, type CaptionCue } from '@slop2gether/react';
import type { Example } from './gallery';

function PrintingLesson() {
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

export default {
  group: 'Fields',
  render: PrintingLesson,
  icon: 'M2 5h20v14H2zM5 11h4m2 0h8M5 15h8m2 0h4',
} satisfies Example;
