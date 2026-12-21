export type CalendarOptions = {
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  min?: string;
  max?: string;
};

type Heading = { text: string; label: string };
type Destination = { label: string; date: string; disabled: boolean };

export function localCalendarDate(date?: Date): string;
export function calendarMonth(
  cursor: string,
  options?: CalendarOptions,
): {
  active: string;
  label: string;
  previous: Destination;
  next: Destination;
  move(key: string, rtl?: boolean, shiftKey?: boolean): string | undefined;
  weekdays: Heading[];
  weeks: ((Heading & { date: string; outside: boolean }) | null)[][];
};

export type CalendarRange = { start: string; end: string };

export function nextCalendarRange(
  range: CalendarRange,
  date: string,
  isDateDisabled?: (date: string) => boolean,
): CalendarRange;
export function calendarRangePart(
  range: CalendarRange,
  date: string,
): 'start' | 'middle' | 'end' | 'single' | undefined;
