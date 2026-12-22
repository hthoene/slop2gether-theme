import { useState } from 'react';
import { Button, Stack, TransitMap, Typography } from '@slop2gether/react';
import { lines, stopAccess, stops, transferNote, type Connection } from './brinewick';
import { padding } from './transit-fields';

const routes = lines.map(({ name }) => ({ id: name, label: name }));
const stations = stops.map((label, index) => ({
  id: label,
  label,
  lines: lines.filter(({ start, end }) => start <= index && index <= end).map(({ name }) => name),
}));

function StopAccess({ name }: { name: string }) {
  return (
    <Typography as="span" variant="caption" style={{ display: 'block' }}>
      {stopAccess(name)}
      {name === 'Fish Market' && ` from street · ${transferNote}`}
    </Typography>
  );
}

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
        <Typography role="status">
          <strong>{station.label}</strong>
          <br />
          {station.lines.join(' · ')}
          <StopAccess name={station.label} />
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

export function JourneyMap({ trip }: { trip: Connection }) {
  const journey = trip.legs.map(({ id, stops }) => ({
    line: id,
    from: stops[0].id,
    to: stops[stops.length - 1].id,
  }));
  const [stop, setStop] = useState(journey[0].from);
  const reverse = stops.indexOf(journey[0].from) > stops.indexOf(journey[0].to);
  const calls = trip.legs.flatMap(({ id, stops }) => {
    const call = stops.find((item) => item.id === stop);
    return call ? [{ line: id, call }] : [];
  });
  return (
    <Stack gap="small" style={{ padding }}>
      <TransitMap
        label="Journey stops and connecting lines"
        lines={routes}
        stops={reverse ? [...stations].reverse() : stations}
        journey={journey}
        value={stop}
        onValueChange={setStop}
      />
      <Typography
        role="status"
        style={{
          borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
          paddingBlockStart: padding,
        }}
      >
        <strong>{stop}</strong>
        {calls.length === 0 && ' · Not on this journey'}
        {calls.map(({ line, call }) => (
          <span key={line} style={{ display: 'block' }}>
            {line} · <time dateTime={call.dateTime}>{call.time}</time>
          </span>
        ))}
        <StopAccess name={stop} />
      </Typography>
    </Stack>
  );
}
