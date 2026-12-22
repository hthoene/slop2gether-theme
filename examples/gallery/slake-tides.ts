/** Times are minutes after midnight at the mill. */
export type Span = { from: number; to: number };

const dayMinutes = 1440;
const cycle = 745.2;
const firstHighWater = Date.parse('2026-01-01T04:40Z') / 60_000;

/** The road floods 95 minutes before high water and clears 95 minutes after it. */
const flooded = 95;
/** The pond holds enough water for the wheel once the sea has dropped below it. */
const wheel = { start: 190, stop: 355, earliest: 8 * 60, latest: 21 * 60 };

function highWaters(date: string) {
  const start = Date.parse(date) / 60_000;
  const first = Math.floor((start - firstHighWater) / cycle) - 1;
  return Array.from(
    { length: 6 },
    (_, index) => Math.round((firstHighWater + (first + index) * cycle - start) / 5) * 5,
  );
}

function clip(spans: Span[], from: number, to: number, shortest = 1) {
  return spans
    .map((span) => ({ from: Math.max(from, span.from), to: Math.min(to, span.to) }))
    .filter((span) => span.to - span.from >= shortest);
}

export function roadClosed(date: string, from = 0, to = dayMinutes) {
  const spans = highWaters(date).map((time) => ({ from: time - flooded, to: time + flooded }));
  return clip(spans, from, to);
}

export function wheelTurns(date: string) {
  const spans = highWaters(date).map((time) => ({
    from: time + wheel.start,
    to: time + wheel.stop,
  }));
  return clip(spans, wheel.earliest, wheel.latest, 30);
}

export function clock(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export const spanText = ({ from, to }: Span) => `${clock(from)} to ${clock(to)}`;

const checkIn = { from: 15 * 60, to: 21 * 60 };

/** One sentence that tells drivers when to come on their arrival day. */
export function arrivalAdvice(date: string) {
  const [closed] = roadClosed(date, checkIn.from - 30, checkIn.to);
  if (!closed)
    return 'The road is dry all afternoon and evening. Come any time from 15:00 to 21:00.';
  const before = closed.from > checkIn.from ? `from 15:00 to ${clock(closed.from)}` : '';
  const after = closed.to < checkIn.to ? `from ${clock(closed.to)} to 21:00` : '';
  return `Drive across ${[before, after].filter(Boolean).join(' or ')}. In between, the sea is over the road.`;
}
