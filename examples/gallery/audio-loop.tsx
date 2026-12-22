import { AudioWaveform, Button, Stack, Typography } from '@slop2gether/react';
import { clock, type usePassage } from './cue-deck';

type Passage = ReturnType<typeof usePassage>;
const marker = {
  '--s2g-control-height': 'var(--s2g-space-12)',
  flex: 1,
  paddingInline: 'var(--s2g-space-1)',
};

function timestamp(seconds: number) {
  const tenths = Math.round(seconds * 10);
  return clock(tenths / 10) + '.' + (tenths % 10);
}

export function AudioLoop({ passage, amplitudes }: { passage: Passage; amplitudes?: number[] }) {
  const { a, region, duration } = passage;
  return (
    <Stack gap="small">
      <AudioWaveform
        amplitudes={amplitudes}
        region={region}
        label="Position"
        duration={duration}
        value={passage.elapsed}
        step={duration < 1 ? 'any' : 0.1}
        onChange={(event) => passage.seek(event.currentTarget.valueAsNumber)}
      />
      <Stack direction="row" gap="small" role="group" aria-label="Passage loop">
        <Button
          style={marker}
          aria-label="Set A at current position, loop start"
          aria-disabled={!passage.canStart}
          onClick={passage.markStart}
        >
          Set A
        </Button>
        <Button
          style={marker}
          aria-label="Set B at current position, loop end"
          aria-disabled={!passage.canEnd}
          onClick={passage.markEnd}
        >
          Set B
        </Button>
        <Button
          style={marker}
          aria-label="Clear loop"
          aria-disabled={a === undefined}
          onClick={passage.clear}
        >
          Clear
        </Button>
      </Stack>
      <Typography
        variant="caption"
        role="status"
        style={{ textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}
      >
        {region
          ? `Looping ${timestamp(region.start)} – ${timestamp(region.end)}`
          : a !== undefined
            ? `A at ${timestamp(a)} · Set B later in the track`
            : 'Set A and B to loop a passage'}
      </Typography>
    </Stack>
  );
}
