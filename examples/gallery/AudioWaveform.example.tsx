import { Button, Notice, Stack, Typography } from '@slop2gether/react';
import { AudioLoop } from './audio-loop';
import { usePassage } from './cue-deck';
import type { Example } from './gallery';
import { Cover, sceneLength, scenes } from './night-tram';
import { tramPeaks } from './tram-peaks';

const duration = sceneLength * scenes.length;
const peaks = tramPeaks.flatMap((scene) =>
  Array.from({ length: 20 }, (_, i) => Math.max(...scene.slice(i * 4, i * 4 + 4))),
);

function ScoreWaveform() {
  const passage = usePassage({ start: 0, duration, source: 'last-car.mp3' });
  const { media, playing, failed, resume, pause } = passage;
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
        <Button onClick={playing ? pause : resume}>{playing ? 'Pause' : 'Play'}</Button>
      </Stack>
      <AudioLoop passage={passage} amplitudes={peaks} />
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
