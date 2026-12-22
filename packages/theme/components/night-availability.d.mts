export type StayNight = {
  /** Price of the night that begins on this date, in your own unit. */
  price: number;
  taken?: boolean;
  /** Limits for stays that begin on this date. */
  minNights?: number;
  maxNights?: number;
  /** Nobody can arrive or leave on this date. A text explains why. */
  noArrival?: boolean | string;
  noDeparture?: boolean | string;
};

export type StayUnit = {
  id: string;
  name: string;
  /** Nights on offer by ISO date, such as `2026-05-15`. Missing dates are not offered. */
  nights: Readonly<Record<string, StayNight>>;
};

/** Half-open: the departure day is free for the next guest's arrival. */
export type Stay = { arrival: string; departure: string };

export type StayIssue = {
  type: 'taken' | 'closed' | 'tooShort' | 'tooLong' | 'noArrival' | 'noDeparture' | 'rule';
  date: string;
  nights?: number;
  reason?: string;
};

export type NightState = 'free' | 'taken' | 'closed';

/** Returns a reason when your own rules exclude a stay. */
export type CheckStay<Unit extends StayUnit = StayUnit> = (
  unit: Unit,
  stay: Stay,
) => string | undefined;

export function addDays(date: string, days: number): string;
export function countNights(stay: Stay): number;
export function stayNights(stay: Stay): string[];
export function nextStay(stay: Stay, date: string): Stay;
export function dayState(unit: StayUnit, date: string): { before: NightState; night: NightState };
export function takenStays(unit: StayUnit, dates: readonly string[]): Stay[];
export function latestDeparture(unit: StayUnit, arrival: string): string;
export function arrivalIssue(unit: StayUnit, date: string): StayIssue | undefined;
export function stayIssue<Unit extends StayUnit>(
  unit: Unit,
  stay: Stay,
  checkStay?: CheckStay<Unit>,
): StayIssue | undefined;
export function nearestStay<Unit extends StayUnit>(
  unit: Unit,
  stay: Stay,
  checkStay?: CheckStay<Unit>,
  reach?: number,
): Stay | undefined;
export function sumNights(unit: StayUnit, stay: Stay): number;
