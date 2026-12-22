import { useState } from 'react';
import { KeyframeEditor, Stack, Typography, type KeyframeTrack } from '@slop2gether/react';
import type { Example } from './gallery';

function TitleOpacity() {
  const [frame, setFrame] = useState(12);
  const [track, setTrack] = useState<KeyframeTrack>({
    base: 100,
    keyframes: [
      { frame: 0, value: 0 },
      { frame: 24, value: 100 },
      { frame: 72, value: 100 },
      { frame: 95, value: 0 },
    ],
  });
  return (
    <Stack gap="small">
      <Typography as="h3" variant="heading">
        Opening title · Frame {frame}
      </Typography>
      <KeyframeEditor
        label="Opacity"
        min={0}
        max={100}
        duration={96}
        frame={frame}
        track={track}
        formatValue={(value) => Number(value.toFixed(1)) + '%'}
        onChange={setTrack}
        onSeek={setFrame}
      />
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: TitleOpacity,
  icon: 'M2 12h5m10 0h5M12 5l5 7-5 7-5-7Z',
} satisfies Example;
