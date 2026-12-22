import { useState } from 'react';
import { Checkbox, PullToRefresh, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const gauges = [
  ['North weir', 162, 3],
  ['Swan steps', 141, 2],
  ['Cotton mill', 118, 1],
  ['Ferry landing', 106, -1],
  ['Oyster pier', 97, -3],
  ['Lower lock', 95, -2],
  ['Reed marsh', 89, -4],
  ['South spit', 82, -3],
  ['Outer light', 73, -2],
] as const;

function GaugeList({ reading }: { reading: number }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {gauges.map(([station, level, change]) => (
        <li
          key={station}
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 'var(--s2g-space-2)',
            padding: 'var(--s2g-space-3) var(--s2g-space-1)',
            borderBlockEnd: 'var(--s2g-border-width) solid var(--s2g-border)',
          }}
        >
          {station}
          <strong style={{ whiteSpace: 'nowrap', fontWeight: 'var(--s2g-weight-semibold)' }}>
            {level + Math.round(10 * change * Math.sin(reading / 10))} cm
          </strong>
        </li>
      ))}
    </ul>
  );
}

function RiverLevels() {
  const [reading, setReading] = useState(0);
  const [fail, setFail] = useState(false);
  const minutes = (8 * 60 + reading * 5) % 1440;
  const time = [Math.floor(minutes / 60), minutes % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');

  async function update() {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (fail) {
      setFail(false);
      throw new Error('Station link lost');
    }
    setReading((value) => value + 1);
  }

  return (
    <Stack style={{ maxInlineSize: '26rem', marginInline: 'auto' }}>
      <Stack direction="row" justify="space-between" align="center" gap="small">
        <Typography as="h3" variant="heading">
          Alder estuary
        </Typography>
        <Typography variant="caption">Water levels · {time}</Typography>
      </Stack>
      <PullToRefresh
        label="Alder estuary tide gauges"
        onRefresh={update}
        labels={{ success: 'Levels updated', error: 'Station link lost' }}
        style={{ '--s2g-pull-to-refresh-height': 'min(44dvh, 18rem)' }}
      >
        <GaugeList reading={reading} />
      </PullToRefresh>
      <label className="s2g-choice" style={{ minBlockSize: 'var(--s2g-space-12)' }}>
        <Checkbox checked={fail} onChange={() => setFail(!fail)} />
        Fail next refresh
      </label>
    </Stack>
  );
}

export default {
  group: 'Feedback',
  render: RiverLevels,
  icon: 'M12 2v10m-4-4 4 4 4-4 M5 10a8 8 0 1 0 14 0',
} satisfies Example;
