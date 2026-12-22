import type { JourneyLeg } from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';

type Access = 'Step-free' | 'Stairs required' | 'Access unknown';

const access = new Map<string, Access>([
  ['West Dunes', 'Step-free'],
  ['Net Works', 'Stairs required'],
  ['Ropewalk', 'Step-free'],
  ['Fish Market', 'Step-free'],
  ['Dry Dock', 'Access unknown'],
  ['East Pier', 'Step-free'],
  ['Seal Point', 'Step-free'],
]);
export const stops = [...access.keys()];

export function stopAccess(name: string): Access {
  return access.get(name) ?? 'Access unknown';
}

// Both platforms have level street entrances, but the connecting footbridge has stairs.
const marketTransfer: Access = 'Stairs required';
export const transferNote = `${marketTransfer} between tram stop A and berth B`;

const market = stops.indexOf('Fish Market');
const last = stops.length - 1;
const interval = 20;
const minute = 60_000;
const longDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
});
const bus = { name: 'Bus 16', minutes: 6, inbound: 2, outbound: 2, start: 0, end: last };
const tram = { name: 'Tram 4', minutes: 3, inbound: 9, outbound: 15, start: 0, end: market };
const ferry = { name: 'Ferry F2', minutes: 4, inbound: 10, outbound: 14, start: market, end: last };

export const lines = [tram, bus, ferry];

export function travelDate(time: number) {
  return longDate.format(time * minute);
}

export function clock(time: number) {
  return new Date(time * minute).toISOString().split('T')[1].slice(0, 5);
}

// Each line runs every 20 minutes. Identify the same vehicle at every stop by
// its scheduled time at Fish Market, even if it reaches the next stop tomorrow.
function deviation(line: typeof bus, marketTime: number) {
  const slot = new Date(marketTime * minute).getUTCMinutes();
  if (line === tram && (slot === 29 || slot === 55)) return 'Cancelled';
  if (line === tram && slot === 9) return 6;
  if (line === ferry && slot === 54) return 7;
  if (line === bus && slot === 22) return 5;
  if (line === bus && slot === 42) return 'Cancelled';
  return 0;
}

function stamp(time: number, withDate: boolean) {
  const date = shortDate.format(time * minute).replace(' ', '\u00a0');
  return {
    dateTime: new Date(time * minute).toISOString().split('.')[0],
    time: withDate ? `${clock(time)} ${date}` : clock(time),
  };
}

function ride(line: typeof bus, from: number, to: number, planned: number) {
  const step = Math.sign(to - from);
  const change = deviation(line, planned + (market - from) * step * line.minutes);
  const cancelledLabel = typeof change === 'string' ? change : undefined;
  const delay = typeof change === 'number' ? change : 0;
  const start = planned + delay;
  const duration = Math.abs(to - from) * line.minutes;
  const terminus = step > 0 ? line.end : line.start;
  const leg: JourneyLeg = {
    id: line.name,
    service: `${line.name} to ${stops[terminus]}`,
    detail: delay ? `${delay} min late · ${duration} min ride` : `${duration} min`,
    cancelledLabel,
    stops: Array.from({ length: Math.abs(to - from) + 1 }, (_, index) => {
      const name = stops[from + index * step];
      const time = start + index * line.minutes;
      const scheduled = delay
        ? stamp(time - delay, travelDate(time) !== travelDate(time - delay))
        : undefined;
      return { id: name, name, ...stamp(time, true), scheduled };
    }),
  };
  return { leg, start, end: start + duration, planned };
}

function* rides(line: typeof bus, from: number, to: number, limit: number, backwards = false) {
  const distance = (from - market) * Math.sign(to - from);
  const phase = (distance < 0 ? line.inbound : line.outbound) + distance * line.minutes;
  // Delays are shorter than the headway. Include the previous departure, which may still be due.
  const base = phase + Math.floor((limit - phase) / interval) * interval;
  for (let planned = base; ; planned += backwards ? -interval : interval) {
    const run = ride(line, from, to, planned);
    if (backwards ? run.end <= limit : run.start >= limit) yield run;
  }
}

type Ride = ReturnType<typeof ride>;

function journeyAccess(legs: JourneyLeg[]): Access {
  const required = legs.flatMap(({ stops }) => [
    stopAccess(stops[0].id),
    stopAccess(stops[stops.length - 1].id),
  ]);
  if (legs.length > 1) required.push(marketTransfer);
  if (required.includes('Stairs required')) return 'Stairs required';
  return required.every((value) => value === 'Step-free') ? 'Step-free' : 'Access unknown';
}

function trip(first: Ride, next?: Ride) {
  const legs = [first.leg];
  if (next) {
    const walk = next.leg.id === ferry.name ? 'Walk to berth B' : 'Walk to tram stop A';
    first.leg.transferAfter = `${next.start - first.end} min to change · ${walk} · ${marketTransfer}`;
    legs.push(next.leg);
  }
  const final = next ?? first;
  return {
    access: journeyAccess(legs),
    departure: first.start,
    arrival: final.end,
    plannedDeparture: first.planned,
    plannedArrival: final.planned + final.end - final.start,
    duration: `${final.end - first.start} min`,
    legs,
  };
}

export type Connection = ReturnType<typeof trip>;

function localMinutes(date: string, time: string) {
  // Use UTC arithmetic for the repeating local timetable, independent of the device time zone.
  return Date.parse(`${date}T${time}Z`) / minute;
}

function onwardRide(line: typeof bus, to: number, arrival: number) {
  for (const run of rides(line, market, to, arrival + 4)) {
    if (!run.leg.cancelledLabel) return run;
  }
}

export function connections(
  from: number,
  to: number,
  date = localCalendarDate(),
  time = '08:00',
  arriveBy = false,
  stepFree = false,
) {
  const limit = localMinutes(date, time);
  if (from === to || !Number.isFinite(limit)) return [];
  const crosses = (from - market) * (to - market) < 0;
  const firstLine = from < market || (from === market && to < market) ? tram : ferry;
  const trips: Connection[] = [];
  for (const line of [bus, firstLine]) {
    const transfer = line !== bus && crosses;
    let count = 0;
    for (const first of rides(line, from, transfer ? market : to, limit, arriveBy)) {
      if (first.leg.cancelledLabel) continue;
      const next = transfer ? onwardRide(line === tram ? ferry : tram, to, first.end) : undefined;
      const journey = trip(first, next);
      if (arriveBy && journey.arrival > limit) continue;
      trips.push(journey);
      if (++count === 6) break;
    }
  }
  return trips
    .filter((trip) => !stepFree || trip.access === 'Step-free')
    .sort((a, b) =>
      arriveBy
        ? b.arrival - a.arrival || b.departure - a.departure
        : a.departure - b.departure || a.arrival - b.arrival,
    );
}

export function departures(from: number, date: string, time: string) {
  const limit = localMinutes(date, time);
  if (!Number.isFinite(limit)) return [];
  const rows = [];
  for (const line of lines) {
    if (from < line.start || from > line.end) continue;
    for (const to of [line.start, line.end]) {
      if (from === to) continue;
      let count = 0;
      for (const run of rides(line, from, to, limit)) {
        rows.push({
          id: `${line.name}-${to}-${run.planned}`,
          date: travelDate(run.start),
          ...stamp(run.start, false),
          scheduled: run.leg.stops[0].scheduled,
          cancelledLabel: run.leg.cancelledLabel,
          line: line.name,
          direction: stops[to],
          trip: trip(run),
        });
        if (++count === 6) break;
      }
    }
  }
  return rows.sort((a, b) => a.trip.departure - b.trip.departure);
}
