import { WorldClock, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';
import { studios } from './nightjar';

function WorldClockDemo() {
  return (
    <Stack gap="small">
      <Typography variant="caption">Soundcheck · 1 Jan 2027 at 02:00 UTC</Typography>
      <WorldClock
        label="Local studio times"
        value={Date.parse('2027-01-01T02:00Z')}
        places={studios.slice(0, 3)}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: WorldClockDemo,
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2',
} satisfies Example;
