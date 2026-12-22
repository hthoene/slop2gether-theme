import { calendarRangeDays, calendarRangeDetails } from './calendar.mjs';

const dayMs = 86_400_000;

/** Moves an ISO date by whole days. */
export function addDays(date, days) {
  return new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);
}

/** Nights between arrival and departure. The departure day is not a night. */
export function countNights({ arrival, departure }) {
  const days = calendarRangeDays({ start: arrival, end: departure });
  return days ? days - 1 : 0;
}

/** The dates of all nights in a stay. */
export function stayNights(stay) {
  return Array.from({ length: countNights(stay) }, (_, index) => addDays(stay.arrival, index));
}

/** Arrival first, then departure. An earlier second date becomes the arrival. */
export function nextStay({ arrival, departure }, date) {
  const range = { start: arrival, end: departure };
  // Two calendar days are one night, so the same date twice starts again.
  const next = calendarRangeDetails(range, date, undefined, { minDays: 2 }).range;
  return { arrival: next.start, departure: next.end };
}

function isFree(unit, date) {
  const night = unit.nights[date];
  return !!night && !night.taken;
}

function nightState(unit, date) {
  const night = unit.nights[date];
  if (!night) return 'closed';
  return night.taken ? 'taken' : 'free';
}

/** A day has two halves: the night before it and the night that begins on it. */
export function dayState(unit, date) {
  return { before: nightState(unit, addDays(date, -1)), night: nightState(unit, date) };
}

/** Consecutive taken nights in the shape of stays, for drawing them as one block. */
export function takenStays(unit, dates) {
  const stays = [];
  for (const date of dates) {
    if (nightState(unit, date) !== 'taken') continue;
    const last = stays.at(-1);
    if (last?.departure === date) last.departure = addDays(date, 1);
    else stays.push({ arrival: date, departure: addDays(date, 1) });
  }
  return stays;
}

function reasonOf(rule) {
  return typeof rule === 'string' ? rule : undefined;
}

/** The latest departure after an arrival: the first day whose night is not free. */
export function latestDeparture(unit, arrival) {
  let date = arrival;
  while (isFree(unit, date)) date = addDays(date, 1);
  return date;
}

/** Why an arrival alone is not possible. */
export function arrivalIssue(unit, date) {
  const night = unit.nights[date];
  if (!night) return { type: 'closed', date };
  if (night.taken) return { type: 'taken', date };
  if (night.noArrival) return { type: 'noArrival', date, reason: reasonOf(night.noArrival) };
}

/** Why a complete stay is not possible, or undefined when it is. */
export function stayIssue(unit, stay, checkStay) {
  const { arrival, departure } = stay;
  const issue = arrivalIssue(unit, arrival);
  if (issue) return issue;
  const nights = stayNights(stay);
  const blocked = nights.find((date) => !isFree(unit, date));
  if (blocked) return { type: unit.nights[blocked] ? 'taken' : 'closed', date: blocked };
  const { minNights = 1, maxNights = Infinity } = unit.nights[arrival];
  if (nights.length < minNights) return { type: 'tooShort', date: arrival, nights: minNights };
  if (nights.length > maxNights) return { type: 'tooLong', date: arrival, nights: maxNights };
  const last = unit.nights[departure];
  if (last?.noDeparture) {
    return { type: 'noDeparture', date: departure, reason: reasonOf(last.noDeparture) };
  }
  const reason = checkStay?.(unit, stay);
  if (reason) return { type: 'rule', date: arrival, reason };
}

/** Moving a stay costs one per day. Changing its length costs more, so the length is kept first. */
function difference(stay, arrival, nights) {
  const length = countNights(stay);
  const start = (Date.parse(arrival) - Date.parse(stay.arrival)) / dayMs;
  const end = start + nights - length;
  return Math.min(Math.abs(start), Math.abs(end)) + 1.5 * Math.abs(nights - length);
}

/** The possible stay closest to the wanted one, up to three weeks away. */
export function nearestStay(unit, stay, checkStay, reach = 21) {
  const length = Math.max(1, countNights(stay));
  const longest = Math.max(length, unit.nights[stay.arrival]?.minNights ?? 1) + 7;
  let best;
  let bestCost = Infinity;
  for (let step = 0; step <= reach * 2; step++) {
    // 0, 1, -1, 2, -2: later wins over earlier at the same distance.
    const arrival = addDays(stay.arrival, step % 2 ? (step + 1) / 2 : -step / 2);
    if (arrivalIssue(unit, arrival)) continue;
    for (let nights = 1; nights <= longest; nights++) {
      const cost = difference(stay, arrival, nights);
      if (cost >= bestCost) continue;
      const candidate = { arrival, departure: addDays(arrival, nights) };
      if (stayIssue(unit, candidate, checkStay)) continue;
      best = candidate;
      bestCost = cost;
    }
  }
  return best;
}

/** Sum of the night prices. Add fees and taxes in the project. */
export function sumNights(unit, stay) {
  return stayNights(stay).reduce((sum, date) => sum + (unit.nights[date]?.price ?? 0), 0);
}
