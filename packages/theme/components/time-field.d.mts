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

export const timeFieldTexts: Required<TimeValidationMessages & TimePickerLabels>;

export type TimeValidationMessages = {
  invalidFormat?: string;
  min?: (min: string) => string;
  max?: (max: string) => string;
  range?: (min: string, max: string) => string;
  step?: (seconds: number) => string;
  unavailable?: string;
};

type DisabledReason = (block: string) => string | undefined;

export function getTimeError(
  value: string,
  options: TimeConstraints & { stepBase?: string; disabledReason?: DisabledReason },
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
  confirm?: (time: string) => string;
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
  getPickerPreview?: (time: string) => string,
  disabledReason?: DisabledReason,
): () => void;
