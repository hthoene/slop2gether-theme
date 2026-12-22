export type ClockPlace = { name: string; timeZone: string };
export type WorldClockOptions = { locale?: string; referenceTimeZone?: string };

export function formatWorldClock(
  value: Date | number,
  places: readonly ClockPlace[],
  options?: WorldClockOptions,
): (ClockPlace & { time: string; date: string; offset: string; dayChange: number })[];
