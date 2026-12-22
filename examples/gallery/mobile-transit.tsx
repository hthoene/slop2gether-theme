import { Fragment, useId, useState, type CSSProperties } from 'react';
import {
  Button,
  IconButton,
  JourneyTimeline,
  MobileNavigationStack,
  Select,
  Typography,
} from '@slop2gether/react';
import { connections, stops, type Connection } from './brinewick';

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

function Departure({ trip, open }: { trip: Connection; open: () => void }) {
  const { departure, arrival, duration, legs } = trip;
  const lines = legs.map((leg) => leg.id).join(' → ');
  return (
    <Button
      aria-label={`Depart ${departure}, arrive ${arrival}, ${duration}, ${changeCount(trip)}, ${lines}`}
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
      <strong>{departure}</strong>
      <span>{arrival}</span>
      <span style={{ textAlign: 'end' }}>{duration}</span>
      <span style={{ textAlign: 'end' }}>{legs.length - 1}</span>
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
    </Button>
  );
}

function Timetable({ route, open }: { route: Route; open: (trip: Connection) => void }) {
  const [from, to] = route;
  const trips = connections(from, to);
  return (
    <>
      <Typography role="status" style={{ paddingInline: padding, paddingBlockEnd: padding }}>
        {trips.length ? 'Weekdays · 08:00–10:00' : 'Choose two different stops.'}
      </Typography>
      {trips.length > 0 && (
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
            aria-label={`Departures from ${stops[from]} to ${stops[to]}`}
            style={{ margin: 0, padding: 0, listStyle: 'none' }}
          >
            {trips.map((trip) => (
              <li key={trip.departure + trip.legs[0].id}>
                <Departure trip={trip} open={() => open(trip)} />
              </li>
            ))}
          </ol>
        </>
      )}
    </>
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
                heading: `${selected.departure} – ${selected.arrival}`,
                children: (
                  <div style={{ padding: 'var(--s2g-space-4)' }}>
                    <Typography style={{ marginBlockEnd: 'var(--s2g-space-4)' }}>
                      {selected.duration} · {changeCount(selected)}
                    </Typography>
                    <JourneyTimeline legs={selected.legs} aria-label="Journey details" />
                  </div>
                ),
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
