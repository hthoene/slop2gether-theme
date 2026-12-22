import { AudioWaveform, Button, Notice, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';
import { Cover, sceneLength, scenes, useScore } from './night-tram';
import { tramPeaks } from './tram-peaks';

const duration = sceneLength * scenes.length;
const peaks = tramPeaks.flatMap((scene) =>
  Array.from({ length: 20 }, (_, i) => Math.max(...scene.slice(i * 4, i * 4 + 4))),
);

function ScoreWaveform() {
  const { media, playing, position, failed, seek, play, pause } = useScore();
  return (
    <Stack style={{ maxInlineSize: '30rem', marginInline: 'auto' }}>
      {media}
      <Stack direction="row">
        <div style={{ width: 'var(--s2g-space-12)', flexShrink: 0 }}>
          <Cover />
        </div>
        <div style={{ flex: 1 }}>
          <Typography as="h3" variant="heading">
            Last Car
          </Typography>
          <Typography variant="caption">Ida Bell · Night Tram</Typography>
        </div>
        <Button onClick={playing ? pause : () => play(position >= duration ? 0 : position)}>
          {playing ? 'Pause' : 'Play'}
        </Button>
      </Stack>
      <AudioWaveform
        label="Position"
        duration={duration}
        amplitudes={peaks}
        value={position}
        step={0.1}
        onChange={(event) => seek(event.currentTarget.valueAsNumber)}
      />
      {failed && (
        <Notice variant="error" role="alert" label="Audio unavailable">
          Check your connection and press Play to retry.
        </Notice>
      )}
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: ScoreWaveform,
  icon: 'M2 10v4M6 5v14M10 8v8M14 2v20M18 7v10M22 10v4',
} satisfies Example;
