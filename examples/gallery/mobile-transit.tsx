import { Fragment, useId, useState, type CSSProperties } from 'react';
import {
  Button,
  DateField,
  FormField,
  IconButton,
  JourneyTimeline,
  MobileNavigationStack,
  SegmentedControl,
  Select,
  Stack,
  TimeField,
  Typography,
} from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import { getDateLimits } from '@slop2gether/theme/components/date-field.mjs';
import { getTimeError } from '@slop2gether/theme/components/time-field.mjs';
import { clock, connections, stops, travelDate, type Connection } from './brinewick';

const border = 'var(--s2g-border-width) solid var(--s2g-border)';
const padding = 'clamp(var(--s2g-space-2), 3.2%, var(--s2g-space-3))';
const columns: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr) 1.15fr 1.1fr',
  alignItems: 'baseline',
  paddingInline: padding,
  columnGap: 'var(--s2g-space-1)',
  textAlign: 'start',
  borderBlockEnd: border,
};

type Route = [number, number];

function StopFields({ route, change }: { route: Route; change: (route: Route) => void }) {
  const id = useId();
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'auto minmax(0, 1fr) auto',
        alignItems: 'center',
        rowGap: 'var(--s2g-space-2)',
        columnGap: 'var(--s2g-space-1)',
        fontSize: 'var(--s2g-font-size-sm)',
        fontWeight: 'var(--s2g-weight-semibold)',
        padding,
      }}
    >
      {route.map((stop, index) => (
        <Fragment key={index}>
          <label htmlFor={id + index}>{index === 0 ? 'From' : 'To'}</label>
          <Select
            id={id + index}
            ignoreAccents
            value={stop}
            onChange={(event) => {
              const next: Route = [...route];
              next[index] = Number(event.currentTarget.value);
              change(next);
            }}
          >
            {stops.map((name, id) => (
              <option key={name} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </Fragment>
      ))}
      <IconButton
        label="Swap stops"
        title="Swap stops"
        onClick={() => change([route[1], route[0]])}
        style={{ gridColumn: 3, gridRow: '1 / 3' }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M7 20V4m-5 5 5-5 5 5m5-5v16m-5-5 5 5 5-5" />
        </svg>
      </IconButton>
    </div>
  );
}

function changeCount({ legs }: Connection) {
  return legs.length === 1 ? '0 changes' : '1 change';
}

function travelDays({ departure, arrival }: Connection) {
  const start = travelDate(departure);
  const end = travelDate(arrival);
  return start === end ? start : `${start} → ${end}`;
}

function Departure({
  trip,
  arriveBy,
  open,
}: {
  trip: Connection;
  arriveBy: boolean;
  open: () => void;
}) {
  const { departure, arrival, duration, legs } = trip;
  const leaves = `${travelDate(departure)} ${clock(departure)}`;
  const arrives = `${travelDate(arrival)} ${clock(arrival)}`;
  const lines = legs.map((leg) => leg.id).join(' → ');
  return (
    <Button
      aria-label={`Depart ${leaves}, arrive ${arrives}, ${duration}, ${changeCount(trip)}, ${lines}`}
      onClick={open}
      style={{
        inlineSize: '100%',
        border: 0,
        borderRadius: 0,
        paddingBlock: 'var(--s2g-space-2)',
        rowGap: 'var(--s2g-space-1)',
        scrollMarginBlockStart: 'var(--s2g-space-12)',
        outlineOffset: 'calc(-2 * var(--s2g-focus-width))',
        ...columns,
      }}
    >
      {[departure, arrival].map((time, index) => (
        <span key={index}>
          {index === (arriveBy ? 1 : 0) ? <strong>{clock(time)}</strong> : clock(time)}
        </span>
      ))}
      <span style={{ textAlign: 'end' }}>{duration}</span>
      <span style={{ textAlign: 'end' }}>{legs.length - 1}</span>
      <Typography as="span" variant="caption" style={{ gridColumn: '1 / -1' }}>
        {travelDays(trip)}
      </Typography>
      <ServiceLine lines={lines} />
    </Button>
  );
}

function ServiceLine({ lines }: { lines: string }) {
  return (
    <Typography
      as="span"
      variant="caption"
      style={{
        gridColumn: '1 / -1',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      {lines}
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="m6 3 5 5-5 5" />
      </svg>
    </Typography>
  );
}

function Timetable({ route, open }: { route: Route; open: (trip: Connection) => void }) {
  const [from, to] = route;
  const [arriveBy, setArriveBy] = useState(false);
  const [date, setDate] = useState(localCalendarDate);
  const [time, setTime] = useState('08:00');
  const dateError = date ? getDateLimits({}).error(date) : 'Enter a travel date.';
  const timeError = time ? getTimeError(time, {}) : 'Enter a time, such as 08:00.';
  const trips = dateError || timeError ? [] : connections(from, to, date, time, arriveBy);
  return (
    <>
      <Stack gap="small" style={{ paddingInline: padding, paddingBlockEnd: padding }}>
        <SegmentedControl
          label="Journey time"
          items={[
            { value: 'departure', label: 'Leave at' },
            { value: 'arrival', label: 'Arrive by' },
          ]}
          value={arriveBy ? 'arrival' : 'departure'}
          onValueChange={(value) => setArriveBy(value === 'arrival')}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s2g-space-2)' }}>
          <FormField label="Date" error={dateError} style={{ flex: '2 1 10.5rem' }}>
            <DateField
              required
              lang="en-GB"
              value={date}
              onChange={(event) => setDate(event.currentTarget.value)}
            />
          </FormField>
          <FormField label="Time" error={timeError} style={{ flex: '1 1 8rem' }}>
            <TimeField
              required
              inputMode="numeric"
              maxLength={5}
              value={time}
              onChange={(event) => setTime(event.currentTarget.value)}
            />
          </FormField>
        </div>
        {from === to && <Typography role="status">Choose two different stops.</Typography>}
      </Stack>
      {trips.length > 0 && <Results route={route} trips={trips} arriveBy={arriveBy} open={open} />}
    </>
  );
}

function Results({
  route: [from, to],
  trips,
  arriveBy,
  open,
}: {
  route: Route;
  trips: Connection[];
  arriveBy: boolean;
  open: (trip: Connection) => void;
}) {
  return (
    <>
      <div
        style={{
          ...columns,
          position: 'sticky',
          insetBlockStart: 0,
          zIndex: 1,
          paddingBlock: 'var(--s2g-space-2)',
          background: 'var(--s2g-surface)',
          fontSize: 'var(--s2g-font-size-sm)',
          fontWeight: 'var(--s2g-weight-semibold)',
        }}
      >
        <span>Depart</span>
        <span>Arrive</span>
        <span style={{ textAlign: 'end' }}>Duration</span>
        <span style={{ textAlign: 'end' }}>Changes</span>
      </div>
      <ol
        role="list"
        aria-label={`Trips from ${stops[from]} to ${stops[to]}`}
        style={{ margin: 0, padding: 0, listStyle: 'none' }}
      >
        {trips.map((trip) => (
          <li key={trip.departure + trip.legs[0].id}>
            <Departure trip={trip} arriveBy={arriveBy} open={() => open(trip)} />
          </li>
        ))}
      </ol>
    </>
  );
}

function JourneyDetails({ trip }: { trip: Connection }) {
  return (
    <div style={{ padding: 'var(--s2g-space-4)' }}>
      <Typography style={{ marginBlockEnd: 'var(--s2g-space-4)' }}>
        {travelDays(trip)}
        <br />
        {trip.duration} · {changeCount(trip)}
      </Typography>
      <JourneyTimeline
        legs={trip.legs}
        aria-label="Journey details"
        style={{ '--s2g-journey-time-width': '12ch', fontSize: 'var(--s2g-font-size-sm)' }}
      />
    </div>
  );
}

export function MobileTransit() {
  const [route, setRoute] = useState<Route>([0, stops.length - 1]);
  const [selected, select] = useState<Connection>();
  return (
    <MobileNavigationStack
      headingAs="h3"
      root={{
        id: 'planner',
        heading: 'Brinewick Transit',
        children: (
          <>
            <StopFields route={route} change={setRoute} />
            <Timetable route={route} open={select} />
          </>
        ),
      }}
      path={
        selected
          ? [
              {
                id: 'journey',
                heading: `${clock(selected.departure)} – ${clock(selected.arrival)}`,
                children: <JourneyDetails trip={selected} />,
              },
            ]
          : []
      }
      onBack={() => select(undefined)}
      style={{
        '--s2g-mobile-navigation-height': 'clamp(16rem, 80dvh, 40rem)',
        '--s2g-control-height': '2.75rem',
        maxInlineSize: '26rem',
        marginInline: 'auto',
        border,
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    />
  );
}
