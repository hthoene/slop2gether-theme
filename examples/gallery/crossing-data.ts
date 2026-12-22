import { closureCsv } from './crossing-log';

export const period = '5–11 October 2026';
export const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const hours = Array.from({ length: 16 }, (_, index) => index + 6);
const firstDay = Date.UTC(2026, 9, 5);

export const closures = closureCsv
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [date, start, seconds, train, vehicles, waited, footbridge, turnedBack] = line.split(',');
    const [hour, minute, second] = start.split(':').map(Number);
    return {
      day: (Date.parse(date) - firstDay) / 86_400_000,
      start: hour * 3600 + minute * 60 + second,
      time: start.slice(0, 5),
      seconds: Number(seconds),
      train,
      vehicles: Number(vehicles),
      waited: Number(waited),
      footbridge: Number(footbridge),
      turnedBack: Number(turnedBack),
    };
  });

export type Closure = (typeof closures)[number];

export function total(list: Closure[], value: (closure: Closure) => number) {
  return list.reduce((sum, closure) => sum + value(closure), 0);
}

export const closedSeconds = total(closures, ({ seconds }) => seconds);

export function median(list: Closure[]) {
  const sorted = list.map(({ seconds }) => seconds).sort((a, b) => a - b);
  const middle = sorted.length / 2;
  return (sorted[Math.ceil(middle) - 1] + sorted[Math.floor(middle)]) / 2;
}

export function longest(list: Closure[]) {
  return Math.max(...list.map(({ seconds }) => seconds));
}

// A closure that runs past the hour counts towards both hours.
export function minutesClosed(day: number, from: number, to: number) {
  const list = closures.filter((closure) => closure.day === day);
  const seconds = total(list, ({ start, seconds }) =>
    Math.max(0, Math.min(start + seconds, to * 3600) - Math.max(start, from * 3600)),
  );
  return Math.round(seconds / 60);
}

function twoParts(large: number, small: number) {
  return `${large}:${String(small).padStart(2, '0')}`;
}

export function minutesAndSeconds(seconds: number) {
  const whole = Math.round(seconds);
  return twoParts(Math.floor(whole / 60), whole % 60);
}

export function hoursAndMinutes(seconds: number) {
  const minutes = Math.round(seconds / 60);
  return twoParts(Math.floor(minutes / 60), minutes % 60);
}

export const trains = [
  { id: 'through', label: 'Through train, does not stop' },
  { id: 'to Wickstow', label: 'To Wickstow, crosses before it stops' },
  { id: 'freight', label: 'Freight train' },
  { id: 'to Corran', label: 'To Corran, stops before it crosses' },
  { id: 'several', label: 'Several trains in one closure' },
].map((train) => ({ ...train, closures: closures.filter((item) => item.train === train.id) }));

export const download = {
  download: 'sallow-lane-closures-2026-10.csv',
  href: `data:text/csv;charset=utf-8,${encodeURIComponent(closureCsv)}`,
  size: `CSV, ${Math.round(closureCsv.length / 1000)} KB`,
};
