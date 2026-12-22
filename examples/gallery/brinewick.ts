import type { JourneyLeg } from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';

export const stops = [
  'West Dunes',
  'Net Works',
  'Ropewalk',
  'Fish Market',
  'Dry Dock',
  'East Pier',
  'Seal Point',
];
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

export function travelDate(time: number) {
  return longDate.format(time * minute);
}

export function clock(time: number) {
  return new Date(time * minute).toISOString().split('T')[1].slice(0, 5);
}

function ride(line: typeof bus, from: number, to: number, earliest: number) {
  const step = Math.sign(to - from);
  const distance = (from - market) * step;
  const phase = (distance < 0 ? line.inbound : line.outbound) + distance * line.minutes;
  const start = phase + Math.ceil((earliest - phase) / interval) * interval;
  const duration = Math.abs(to - from) * line.minutes;
  const terminus = step > 0 ? line.end : line.start;
  const leg: JourneyLeg = {
    id: line.name,
    service: `${line.name} to ${stops[terminus]}`,
    detail: `${duration} min`,
    stops: Array.from({ length: Math.abs(to - from) + 1 }, (_, index) => {
      const name = stops[from + index * step];
      const time = start + index * line.minutes;
      const dateTime = new Date(time * minute).toISOString().split('.')[0];
      const date = shortDate.format(time * minute).replace(' ', '\u00a0');
      return { id: name, name, dateTime, time: `${clock(time)} ${date}` };
    }),
  };
  return { leg, start, end: start + duration };
}

function trip(from: number, to: number, earliest: number, local: boolean) {
  const crosses = !local && (from - market) * (to - market) < 0;
  const line = local ? bus : Math.min(from, to) < market ? tram : ferry;
  const first = ride(line, from, crosses ? market : to, earliest);
  const legs = [first.leg];
  let end = first.end;
  if (crosses) {
    const next = ride(line === tram ? ferry : tram, market, to, end + 4);
    const walk = line === tram ? 'Walk to berth B' : 'Walk to tram stop A';
    first.leg.transferAfter = `${next.start - end} min to change · ${walk}`;
    legs.push(next.leg);
    end = next.end;
  }
  return {
    departure: first.start,
    arrival: end,
    duration: `${end - first.start} min`,
    legs,
  };
}

function localMinutes(date: string, time: string) {
  // Use UTC arithmetic for the repeating local timetable, independent of the device time zone.
  return Date.parse(`${date}T${time}Z`) / minute;
}

export function connections(
  from: number,
  to: number,
  date = localCalendarDate(),
  time = '08:00',
  arriveBy = false,
) {
  if (from === to) return [];
  const limit = localMinutes(date, time);
  const direction = arriveBy ? -1 : 1;
  return [true, false]
    .flatMap((local) => {
      // Each itinerary repeats every 20 minutes, including the transfer at Fish Market.
      const first = trip(from, to, limit, local);
      const shift = arriveBy ? Math.ceil((first.arrival - limit) / interval) : 0;
      return Array.from({ length: 6 }, (_, index) =>
        trip(from, to, first.departure + (direction * index - shift) * interval, local),
      );
    })
    .sort((a, b) =>
      arriveBy
        ? b.arrival - a.arrival || b.departure - a.departure
        : a.departure - b.departure || a.arrival - b.arrival,
    );
}

export type Connection = ReturnType<typeof trip>;

export function departures(from: number, date: string, time: string) {
  const limit = localMinutes(date, time);
  const rows = [];
  for (const line of [bus, tram, ferry]) {
    if (from < line.start || from > line.end) continue;
    for (const to of [line.start, line.end]) {
      if (from === to) continue;
      for (let index = 0; index < 6; index++) {
        const journey = trip(from, to, limit + index * interval, line === bus);
        rows.push({
          id: `${line.name}-${to}-${journey.departure}`,
          date: travelDate(journey.departure),
          dateTime: journey.legs[0].stops[0].dateTime,
          time: clock(journey.departure),
          line: line.name,
          direction: stops[to],
          trip: journey,
        });
      }
    }
  }
  return rows.sort((a, b) => a.trip.departure - b.trip.departure);
}
