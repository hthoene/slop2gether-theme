import { useState } from 'react';
import { Button, Stack, TransitMap, Typography } from '@slop2gether/react';
import { lines, stops } from './brinewick';
import { padding } from './transit-fields';

const routes = lines.map(({ name }) => ({ id: name, label: name }));
const stations = stops.map((label, index) => ({
  id: label,
  label,
  lines: lines.filter(({ start, end }) => start <= index && index <= end).map(({ name }) => name),
}));

export function Network({
  initialStop,
  departures,
  applyStop,
}: {
  initialStop: number;
  departures: (stop: number) => void;
  applyStop: (stop: number, as: 'from' | 'to') => void;
}) {
  const [stop, setStop] = useState(initialStop);
  const station = stations[stop];
  return (
    <Stack gap="small" style={{ padding }}>
      <TransitMap
        label="Choose a stop"
        lines={routes}
        stops={stations}
        value={station.id}
        onValueChange={(id) => setStop(stops.indexOf(id))}
      />
      <Stack
        gap="small"
        style={{
          borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
          paddingBlockStart: padding,
        }}
      >
        <Typography>
          <strong>{station.label}</strong>
          <br />
          {station.lines.join(' · ')}
        </Typography>
        <Button variant="primary" onClick={() => departures(stop)}>
          Departures
        </Button>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'var(--s2g-space-2)',
          }}
        >
          <Button onClick={() => applyStop(stop, 'from')}>From here</Button>
          <Button onClick={() => applyStop(stop, 'to')}>To here</Button>
        </div>
      </Stack>
    </Stack>
  );
}
