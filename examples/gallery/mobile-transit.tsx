import { useState, type CSSProperties } from 'react';
import {
  Button,
  DepartureBoard,
  type MobileStackScreen,
  JourneyTimeline,
  MobileNavigationStack,
  SegmentedControl,
  Stack,
  Typography,
} from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import { getDateLimits } from '@slop2gether/theme/components/date-field.mjs';
import { getTimeError } from '@slop2gether/theme/components/time-field.mjs';
import {
  clock,
  connections,
  departures,
  stopAccess,
  stops,
  travelDate,
  type Connection,
} from './brinewick';
import { JourneyMap, Network } from './transit-network';
import { padding, StepFreeFilter, StopFields, TravelFields, type Search } from './transit-fields';

const border = 'var(--s2g-border-width) solid var(--s2g-border)';
const columns: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr) 1.15fr 1.1fr',
  alignItems: 'baseline',
  paddingInline: padding,
  columnGap: 'var(--s2g-space-1)',
  textAlign: 'start',
  borderBlockEnd: border,
};

function changeCount({ legs }: Connection) {
  return legs.length === 1 ? '0 changes' : '1 change';
}

function travelDays({ departure, arrival }: Connection) {
  const start = travelDate(departure);
  const end = travelDate(arrival);
  return start === end ? start : `${start} → ${end}`;
}

function comparison(expected: number, planned: number) {
  const full = (value: number) => `${travelDate(value)} ${clock(value)}`;
  const changed = expected !== planned;
  return {
    label: changed ? `${full(expected)}, scheduled ${full(planned)}` : full(expected),
    expected: clock(expected),
    planned: changed && clock(planned),
    previousDay: travelDate(expected) !== travelDate(planned) && travelDate(planned),
  };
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
  const leaves = comparison(departure, trip.plannedDeparture);
  const arrives = comparison(arrival, trip.plannedArrival);
  const lines = `${legs.map((leg) => leg.id).join(' → ')} · ${trip.access}`;
  return (
    <Button
      aria-label={`Depart ${leaves.label}, arrive ${arrives.label}, ${duration}, ${changeCount(trip)}, ${lines}`}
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
      {[leaves, arrives].map(({ expected, planned }, index) => (
        <span key={index}>
          {index === (arriveBy ? 1 : 0) ? <strong>{expected}</strong> : expected}
          {planned && (
            <s style={{ display: 'block', color: 'var(--s2g-text-secondary)' }}>{planned}</s>
          )}
        </span>
      ))}
      <span style={{ textAlign: 'end' }}>{duration}</span>
      <span style={{ textAlign: 'end' }}>{legs.length - 1}</span>
      <TripDates trip={trip} departure={leaves.previousDay} arrival={arrives.previousDay} />
      <ServiceLine lines={lines} />
    </Button>
  );
}

function TripDates({
  trip,
  departure,
  arrival,
}: {
  trip: Connection;
  departure: string | false;
  arrival: string | false;
}) {
  const event = departure && arrival ? 'trip' : departure ? 'departure' : 'arrival';
  return (
    <Typography as="span" variant="caption" style={{ gridColumn: '1 / -1' }}>
      {travelDays(trip)}
      {(departure || arrival) && (
        <span style={{ display: 'block' }}>
          Scheduled {event} on {departure || arrival}
        </span>
      )}
    </Typography>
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

function Timetable({
  search,
  change,
  openMap,
  open,
}: {
  search: Search;
  change: (search: Search) => void;
  openMap?: () => void;
  open: (trip: Connection) => void;
}) {
  const { route, date, time } = search;
  const [from, to] = route;
  const [arriveBy, setArriveBy] = useState(false);
  const [stepFree, setStepFree] = useState(false);
  const dateError = date ? getDateLimits({}).error(date) : 'Enter a travel date.';
  const timeError = time ? getTimeError(time, {}) : 'Enter a time, such as 08:00.';
  const valid = !dateError && !timeError;
  const trips =
    valid && to !== undefined ? connections(from, to, date, time, arriveBy, stepFree) : [];
  const rows = valid && to === undefined ? departures(from, date, time) : [];
  return (
    <>
      <StopFields
        openMap={openMap}
        route={route}
        change={(route) => change({ ...search, route })}
      />
      <Stack gap="small" style={{ paddingInline: padding, paddingBlockEnd: padding }}>
        {to !== undefined && (
          <SegmentedControl
            label="Journey time"
            items={[
              { value: 'departure', label: 'Leave at' },
              { value: 'arrival', label: 'Arrive by' },
            ]}
            value={arriveBy ? 'arrival' : 'departure'}
            onValueChange={(value) => setArriveBy(value === 'arrival')}
          />
        )}
        <TravelFields search={search} change={change} dateError={dateError} timeError={timeError} />
        {route.length === 2 && (
          <StepFreeFilter
            route={route}
            checked={stepFree}
            change={setStepFree}
            empty={valid && from !== to && !trips.length}
          />
        )}
        {from === to && <Typography role="status">Choose two different stops.</Typography>}
      </Stack>
      {rows.length > 0 && (
        <DepartureBoard
          aria-label={`Departures from ${stops[from]}`}
          departures={rows}
          onOpen={(id) => {
            const row = rows.find((item) => item.id === id);
            if (row) open(row.trip);
          }}
          style={{ fontSize: 'var(--s2g-font-size-sm)' }}
        />
      )}
      {trips.length > 0 && route.length === 2 && (
        <Results route={route} trips={trips} arriveBy={arriveBy} open={open} />
      )}
    </>
  );
}

function Results({
  route: [from, to],
  trips,
  arriveBy,
  open,
}: {
  route: [number, number];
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

function accessLabel(name: string, endpoint: boolean) {
  const access = stopAccess(name);
  if (endpoint) return access;
  if (access === 'Stairs required') return 'Stairs to exit';
  if (access === 'Access unknown') return 'Exit access unknown';
}

function JourneyDetails({ trip }: { trip: Connection }) {
  const legs = trip.legs.map((leg, legIndex) => ({
    ...leg,
    stops: leg.stops.map((stop, index) => {
      const boarding = legIndex === 0 && index === 0;
      const exiting = legIndex === trip.legs.length - 1 && index === leg.stops.length - 1;
      const label = accessLabel(stop.id, boarding || exiting);
      if (!label) return stop;
      return {
        ...stop,
        name: (
          <>
            {stop.name}
            <Typography as="span" variant="caption" style={{ display: 'block' }}>
              {label}
            </Typography>
          </>
        ),
      };
    }),
  }));
  return (
    <div style={{ padding: 'var(--s2g-space-4)' }}>
      <Typography style={{ marginBlockEnd: 'var(--s2g-space-4)' }}>
        {travelDays(trip)}
        <br />
        {trip.legs[0].cancelledLabel
          ? 'Scheduled stops'
          : `${trip.duration} · ${changeCount(trip)}`}
      </Typography>
      <JourneyTimeline
        legs={legs}
        aria-label="Journey details"
        style={{ '--s2g-journey-time-width': '12ch', fontSize: 'var(--s2g-font-size-sm)' }}
      />
    </div>
  );
}

export function MobileTransit({
  boardOnly = false,
  showMap = false,
}: {
  boardOnly?: boolean;
  showMap?: boolean;
}) {
  const [mapStop, setMapStop] = useState(showMap ? stops.indexOf('Fish Market') : undefined);
  const [search, setSearch] = useState<Search>(() => ({
    route: [0, stops.length - 1],
    date: localCalendarDate(),
    time: '08:00',
  }));
  const [board, setBoard] = useState<Search | undefined>(() =>
    boardOnly
      ? { route: [stops.indexOf('Fish Market')], date: search.date, time: '23:50' }
      : undefined,
  );
  const [selected, select] = useState<Connection>();
  const [showJourney, setShowJourney] = useState(false);
  const screens: MobileStackScreen[] = [];
  if (!boardOnly) {
    screens.push({
      id: 'planner',
      heading: 'Brinewick Transit',
      actions: (
        <button type="button" onClick={() => setBoard({ ...search, route: [search.route[0]] })}>
          Departures
        </button>
      ),
      children: (
        <Timetable
          openMap={() => setMapStop(search.route[0])}
          search={search}
          change={setSearch}
          open={select}
        />
      ),
    });
  }
  if (mapStop !== undefined) {
    screens.push({
      id: 'map',
      heading: 'Brinewick network',
      children: (
        <Network
          initialStop={mapStop}
          departures={(stop) => setBoard({ ...search, route: [stop] })}
          applyStop={(stop, as) => {
            const [from, to] = search.route;
            setSearch({ ...search, route: as === 'from' ? [stop, to ?? from] : [from, stop] });
            setMapStop(undefined);
          }}
        />
      ),
    });
  }
  if (board) {
    screens.push({
      id: 'departures',
      heading: 'Departures',
      children: <Timetable search={board} change={setBoard} open={select} />,
    });
  }
  if (selected) {
    screens.push({
      id: 'journey',
      heading: `${clock(selected.departure)} – ${clock(selected.arrival)}`,
      actions: (
        <button type="button" aria-label="Show journey on map" onClick={() => setShowJourney(true)}>
          Map
        </button>
      ),
      children: <JourneyDetails trip={selected} />,
    });
    if (showJourney) {
      screens.push({
        id: 'journey-map',
        heading: selected.legs[0].cancelledLabel ? 'Cancelled journey' : 'Journey map',
        children: <JourneyMap trip={selected} />,
      });
    }
  }
  return (
    <MobileNavigationStack
      headingAs="h3"
      root={screens[0]}
      path={screens.slice(1)}
      onBack={() => {
        if (showJourney) setShowJourney(false);
        else if (selected) select(undefined);
        else if (board) setBoard(undefined);
        else setMapStop(undefined);
      }}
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
