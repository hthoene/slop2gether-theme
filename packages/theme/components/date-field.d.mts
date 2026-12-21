import type { CalendarOptions } from './calendar.mjs';

export type DateFieldWeekOptions = Pick<CalendarOptions, 'weekStartsOn' | 'showWeekNumbers'>;

export type DateFieldCalendarOptions = DateFieldWeekOptions & {
  closeLabel?: string;
  todayLabel?: string;
  showEventList?: boolean;
  dayMarker?: (date: string) => string | undefined;
};

export function isCalendarDate(value: string): boolean;
export function getDateLimits(
  input: { min?: string; max?: string; defaultValue?: string; step?: number | string },
  isDateDisabled?: (date: string) => boolean,
): { min?: string; max?: string; error: (date: string) => string };
export function selectDate(input: HTMLInputElement, date: string, panel?: HTMLElement): void;
export function validateDateField(input: HTMLInputElement, error?: string): void;
export function connectDateField(
  input: HTMLInputElement,
  pickerLabel?: string,
  isDateDisabled?: (date: string) => boolean,
  calendarOptions?: DateFieldCalendarOptions,
): () => void;
