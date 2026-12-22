import type { FieldFormat } from './field-format.mjs';

export function isSameTime(left: string, right: string): boolean;
export function isTimeRangeReversed(start: string, end: string): boolean;
type TimeRangeOptions = TimeConstraints & {
  stepBase?: { start: string; end: string };
  start: string;
  end: string;
  allowOvernight?: boolean;
  checkInteriorTimes?: boolean;
  disabledReason?: DisabledReason;
  minMinutes?: number;
  maxMinutes?: number;
};

type TimeConstraints = {
  min?: string;
  max?: string;
  step?: number | 'any';
  disabledTimes?: readonly string[];
};

export function getTimeRangeState(
  range: TimeRangeOptions,
): 'orderError' | 'tooShort' | 'tooLong' | 'disabledTime' | 'overnight' | null;
export function getTimeRangeDetails(range: TimeRangeOptions): {
  state: ReturnType<typeof getTimeRangeState>;
  durationMs: number | null;
  disabledTime?: string;
  disabledReason?: string;
};

export function getTimeRangeSuggestion(range: TimeRangeOptions): string | undefined;

export function isTimeAvailable(
  value: string,
  options: TimeConstraints & { stepBase?: string },
): boolean;
export function commitTime(input: HTMLInputElement, value: string): void;

export const timeFieldTexts: {
  invalidFormat: (format: string, example: string) => string;
  missingPeriod: (am: string, pm: string) => string;
  min: (min: string) => string;
  max: (max: string) => string;
  range: (min: string, max: string) => string;
  step: (seconds: number) => string;
  unavailable: string;
  hours: string;
  minutes: string;
  seconds: string;
  milliseconds: string;
  confirm: (time: string) => string;
  empty: string;
};

export type TimeValidationMessages = {
  /** Receives the expected format and an example, such as `HH:MM AM/PM` and `9:30 AM`. */
  invalidFormat?: string | ((format: string, example: string) => string);
  /** A 12-hour time without AM or PM. */
  missingPeriod?: (am: string, pm: string) => string;
  /** Limits come in 24-hour time first and as shown in the field after that. */
  min?: (min: string, shown: string) => string;
  max?: (max: string, shown: string) => string;
  range?: (min: string, max: string, shownMin: string, shownMax: string) => string;
  step?: (seconds: number) => string;
  unavailable?: string;
};

type DisabledReason = (block: string) => string | undefined;

export function getTimeError(
  value: string,
  options: TimeConstraints & {
    stepBase?: string;
    disabledReason?: DisabledReason;
    locale?: string;
    format?: string | FieldFormat;
  },
  messages?: TimeValidationMessages,
): string;
export function validateTime(
  input: HTMLInputElement,
  validationError?: string,
  messages?: TimeValidationMessages,
  disabledReason?: DisabledReason,
): void;

export type TimePickerLabels = {
  hours?: string;
  minutes?: string;
  seconds?: string;
  milliseconds?: string;
  confirm?: (time: string, shown: string) => string;
  empty?: string;
};

export function connectTimeField(
  input: HTMLInputElement,
  trigger: HTMLButtonElement,
  panel: HTMLElement,
  onEdit?: (value: string) => void,
  pickerLabels?: TimePickerLabels,
  validationMessages?: TimeValidationMessages,
  getEmptyPickerTime?: () => string | undefined,
  getPickerPreview?: (time: string, shown: string) => string,
  disabledReason?: DisabledReason,
): () => void;
