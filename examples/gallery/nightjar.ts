export const studios = [
  { name: 'Vancouver', timeZone: 'America/Vancouver' },
  { name: 'New York', timeZone: 'America/New_York' },
  { name: 'London', timeZone: 'Europe/London' },
  { name: 'Mumbai', timeZone: 'Asia/Kolkata' },
  { name: 'Sydney', timeZone: 'Australia/Sydney' },
];

export const references = [{ name: 'UTC', timeZone: 'UTC' }, ...studios];

export function studioTime(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'shortOffset',
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;
  const date = `${part('year').padStart(4, '0')}-${part('month')}-${part('day')}`;
  const time = `${part('hour')}:${part('minute')}`;
  const offset = part('timeZoneName').replace('GMT', 'UTC');
  const local = Date.parse(`${date}T${time}:${part('second')}Z`);
  return { date, time, offset, local };
}

export function resolveStudioTime(date: string, time: string, timeZone: string) {
  const local = Date.parse(`${date}T${time}Z`);
  // Sample both sides of a possible clock change, then verify each offset by round trip.
  const day = 86_400_000;
  const offsets = [local - day, local + day].map((at) => studioTime(at, timeZone).local - at);
  const candidates = [...new Set(offsets)].map((offset) => {
    const instant = local - offset;
    return { instant, ...studioTime(instant, timeZone) };
  });
  const matches = candidates.filter((candidate) => candidate.local === local);
  const error = matches.length
    ? ''
    : `Clocks move forward and skip ${time}. Try ${candidates[0].time}.`;
  return { matches, error };
}
