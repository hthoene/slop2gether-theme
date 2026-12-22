import type { ReactNode } from 'react';
import {
  addDays,
  arrivalIssue,
  dayState,
  stayIssue,
  type CheckStay,
  type Stay,
  type StayUnit,
} from '@slop2gether/theme/components/night-availability.mjs';
import type { nightAvailabilityTexts } from './night-availability.js';

export type NightAvailabilityUnit = StayUnit & {
  /** Shown instead of the name, for example a link to the room. */
  heading?: ReactNode;
  details?: ReactNode;
  /** Why this unit does not suit the guests, whatever the dates. */
  unavailable?: string;
};

/** Empty strings mean that a date is still open. */
export type StayChoice = Stay & { unit?: string };

export type StayTotal = { amount: number; note?: string };

export type NightTexts = typeof nightAvailabilityTexts;

export type Plan<Unit extends NightAvailabilityUnit = NightAvailabilityUnit> = {
  texts: NightTexts;
  formatPrice: (amount: number) => string;
  getTotal: (unit: Unit, stay: Stay) => StayTotal;
  checkStay?: CheckStay<Unit>;
  day: (date: string) => string;
  range: (stay: Stay) => string;
};

export type NightDay = { date: string; weekday: string; day: string; month: string; full: string };

export function listDays(from: string, to: string, locale?: string): NightDay[] {
  const format = (fields: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...fields, calendar: 'gregory', timeZone: 'UTC' });
  const weekday = format({ weekday: 'short' });
  const day = format({ day: 'numeric' });
  const month = format({ month: 'long', year: 'numeric' });
  const full = format({ dateStyle: 'full' });
  const days: NightDay[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const value = new Date(date);
    days.push({
      date,
      weekday: weekday.format(value),
      day: day.format(value),
      month: month.format(value),
      full: full.format(value),
    });
  }
  return days;
}

export function dateFormats(locale?: string) {
  const format = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    calendar: 'gregory',
    timeZone: 'UTC',
  });
  return {
    day: (date: string) => format.format(new Date(date)),
    range: ({ arrival, departure }: Stay) =>
      format.formatRange(new Date(arrival), new Date(departure)),
  };
}

/** Everything a cell shows, in words. */
export function describeDay(unit: StayUnit, { date, full }: NightDay, plan: Plan) {
  const { texts, formatPrice } = plan;
  const { before, night } = dayState(unit, date);
  const { price = 0, minNights = 1, noArrival, noDeparture } = unit.nights[date] ?? {};
  const free = night === 'free';
  let state = free ? texts.free : night === 'taken' ? texts.taken : texts.closed;
  if (free && before === 'taken') state = texts.arrivalOnly;
  if (!free && before === 'free') state = texts.departureOnly;
  return [
    unit.name,
    full,
    state,
    free && formatPrice(price),
    free && minNights > 1 && texts.minNights(minNights),
    free && noArrival && texts.noArrivalDay,
    before === 'free' && noDeparture && texts.noDepartureDay,
  ]
    .filter(Boolean)
    .join(', ');
}

export function isPossible(unit: NightAvailabilityUnit | undefined, stay: Stay, plan: Plan) {
  if (!unit || unit.unavailable) return false;
  return !(stay.departure
    ? stayIssue(unit, stay, plan.checkStay)
    : arrivalIssue(unit, stay.arrival));
}
