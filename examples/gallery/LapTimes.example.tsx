import { useState } from 'react';
import { LapTimes, Stack } from '@slop2gether/react';
import type { Example } from './gallery';
import { LapTarget } from './lap-target';

function TrackLaps() {
  const [targetMs, setTargetMs] = useState<number | undefined>(82640);
  return (
    <Stack>
      <LapTarget targetMs={targetMs} onChange={setTargetMs} />
      <LapTimes
        label="Bendline 400 m laps"
        totalsMs={[84120, 167300, 248720, 331360, 413430]}
        targetMs={targetMs}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: TrackLaps,
  icon: 'M2 5h20M2 12h20M2 19h20M7 3v18M15 3v18',
} satisfies Example;
