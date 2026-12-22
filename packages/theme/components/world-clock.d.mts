export type ClockPlace = { name: string; timeZone: string };
export type WorldClockOptions = {
  locale?: string;
  referenceTimeZone?: string;
  durationMinutes?: number;
};

type LocalTime = { time: string; date: string; offset: string; dayChange: number };

export function formatWorldClock(
  value: Date | number,
  places: readonly ClockPlace[],
  options?: WorldClockOptions,
): (ClockPlace & LocalTime & { end?: LocalTime & { dateTime: string } })[];
