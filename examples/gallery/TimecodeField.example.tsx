import { useState } from 'react';
import { Stack, TimecodeField, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function TitleCue() {
  const [frame, setFrame] = useState(99);
  return (
    <Stack gap="small">
      <strong>Opening title · 25 fps</strong>
      <TimecodeField
        label="Opening title timecode"
        frameRate={25}
        frame={frame}
        maxFrame={249}
        onFrameChange={setFrame}
      />
      <Typography variant="caption">
        Frame {frame + 1} of 250 · {frame < 100 ? 'Title visible' : 'Title clear'}
      </Typography>
      <span>Enter 400 to jump to the first frame without the title. Use ↑ and ↓ to step.</span>
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: TitleCue,
  icon: 'M2 5h20v14H2zM6 9v6m4-6v6m4-6v6m4-6v6',
} satisfies Example;
