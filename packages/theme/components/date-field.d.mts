import type { FieldFormat } from './field-format.mjs';
import type { CalendarOptions, CalendarRange, DayCount } from './calendar.mjs';

export const dateFieldTexts: {
  pickerLabel: (field: string) => string;
  closeLabel: string;
  invalidFormat: (format: string, example: string) => string;
  min: (min: string) => string;
  max: (max: string) => string;
  step: (days: number, base: string) => string;
  unavailable: string;
};

export type DateFieldWeekOptions = Pick<CalendarOptions, 'weekStartsOn' | 'showWeekNumbers'>;

export type DateValidationMessages = {
  /** Receives the expected format and an example, such as `DD/MM/YYYY` and `24/12/2027`. */
  invalidFormat?: string | ((format: string, example: string) => string);
  /** Limits come as `YYYY-MM-DD` first and as shown in the field second. */
  min?: (min: string, shown: string) => string;
  max?: (max: string, shown: string) => string;
  step?: (step: number, base: string, shown: string) => string;
  unavailable?: string;
};

type RangeLimit = 'tooShort' | 'tooLong';

export type DateFieldCalendarOptions = DateFieldWeekOptions & {
  validationMessages?: DateValidationMessages;
  closeLabel?: string;
  weekHeading?: string;
  todayLabel?: string;
  showEventList?: boolean;
  getEmptyFocusDate?: () => string | undefined;
  getRange?: () => CalendarRange | undefined;
  getRangePreview?: (
    date: string,
  ) => (CalendarRange & { limit?: RangeLimit }) | { disabledDate: string } | undefined;
  rangeLimitMessages?: Partial<Record<RangeLimit, string>>;
  rangeConflict?: (date: string, reason: string | undefined, shown: string) => string;
  dayCount?: DayCount;
  disabledReason?: (date: string) => string | undefined;
  dayMarker?: (date: string) => string | undefined;
};

export { isCalendarDate } from './field-format.mjs';
export function getDateLimits(
  input: { min?: string; max?: string; defaultValue?: string; step?: number | string } & {
    locale?: string;
    format?: string | FieldFormat;
  },
  isDateDisabled?: (date: string) => boolean,
  messages?: DateValidationMessages,
  disabledReason?: DateFieldCalendarOptions['disabledReason'],
): { min?: string; max?: string; error: (date: string) => string };
export function selectDate(input: HTMLInputElement, date: string, panel?: HTMLElement): void;
export function validateDateField(input: HTMLInputElement, error?: string): void;
export function connectDateField(
  input: HTMLInputElement,
  pickerLabel?: string | ((field: string) => string),
  isDateDisabled?: (date: string) => boolean,
  calendarOptions?: DateFieldCalendarOptions,
): () => void;
