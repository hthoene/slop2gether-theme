import type { JourneyLeg } from '@slop2gether/react';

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
const bus = { name: 'Bus 16', minutes: 6, inbound: 2, outbound: 2, end: last };
const tram = { name: 'Tram 4', minutes: 3, inbound: 9, outbound: 15, end: market };
const ferry = { name: 'Ferry F2', minutes: 4, inbound: 10, outbound: 14, end: last };

function clock(minutes: number) {
  return [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

function ride(line: typeof bus, from: number, to: number, earliest: number) {
  const step = Math.sign(to - from);
  const distance = (from - market) * step;
  const phase = (distance < 0 ? line.inbound : line.outbound) + distance * line.minutes;
  const start = phase + Math.ceil((earliest - phase) / interval) * interval;
  const duration = Math.abs(to - from) * line.minutes;
  const terminus = step > 0 ? line.end : line === ferry ? market : 0;
  const leg: JourneyLeg = {
    id: line.name,
    service: `${line.name} to ${stops[terminus]}`,
    detail: `${duration} min`,
    stops: Array.from({ length: Math.abs(to - from) + 1 }, (_, index) => {
      const name = stops[from + index * step];
      return { id: name, name, dateTime: clock(start + index * line.minutes) };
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
    departure: clock(first.start),
    arrival: clock(end),
    duration: `${end - first.start} min`,
    legs,
  };
}

export function connections(from: number, to: number) {
  if (from === to) return [];
  return Array.from({ length: 6 }, (_, index) => {
    const earliest = 8 * 60 + interval * index;
    return [trip(from, to, earliest, true), trip(from, to, earliest, false)];
  })
    .flat()
    .sort((a, b) => a.departure.localeCompare(b.departure) || a.arrival.localeCompare(b.arrival));
}

export type Connection = ReturnType<typeof trip>;
