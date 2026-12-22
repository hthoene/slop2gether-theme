export type CalendarOptions = {
  locale?: string;
  today?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  showWeekNumbers?: boolean;
  min?: string;
  max?: string;
};

type Heading = { text: string; label: string };
type Destination = { label: string; date: string; disabled: boolean };

type Choice<T> = Heading & { value: T; disabled: boolean; active: boolean };
type YearPage = { label: string; disabled: boolean; start: number; value: number };

export function localCalendarDate(date?: Date): string;
export function calendarMonth(
  cursor: string,
  options?: CalendarOptions,
): {
  active: string;
  label: string;
  today: { date: string; disabled: boolean };
  previous: Destination;
  next: Destination;
  move(key: string, rtl?: boolean, shiftKey?: boolean): string | undefined;
  choices(
    year?: number,
    start?: number,
  ): {
    label: string;
    start: number;
    previous: YearPage;
    next: YearPage;
    years: Choice<number>[];
    months: Choice<string>[];
  };
  weekNumbers?: { label: string; rows: ((Heading & { year?: string }) | null)[] };
  weekdays: Heading[];
  weeks: ((Heading & { date: string; outside: boolean }) | null)[][];
};

export type CalendarRange = { start: string; end: string };

export type CalendarRangeLimits = { minDays?: number; maxDays?: number };

export type DayCount = boolean | ((days: number, preview: boolean) => string);

export const calendarTexts: {
  dayCount: (days: number, preview: boolean) => string;
  weekHeading: string;
};
export function formatDayCount(days: number, preview: boolean): string;
export function calendarRangeDays(range: CalendarRange): number | undefined;
export function nextCalendarRange(
  range: CalendarRange,
  date: string,
  isDateDisabled?: (date: string) => boolean,
  limits?: CalendarRangeLimits,
): CalendarRange;
export function calendarRangeDetails(
  range: CalendarRange,
  date: string,
  isDateDisabled?: (date: string) => boolean,
  limits?: CalendarRangeLimits,
): { range: CalendarRange; limit?: 'tooShort' | 'tooLong'; disabledDate?: string };
export function calendarRangePart(
  range: CalendarRange,
  date: string,
): 'start' | 'middle' | 'end' | 'single' | undefined;
