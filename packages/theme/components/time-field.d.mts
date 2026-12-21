export function isSameTime(left: string, right: string): boolean;
export function isTimeRangeReversed(start: string, end: string): boolean;
type TimeRangeOptions = TimeConstraints & {
  stepBase?: { start: string; end: string };
  start: string;
  end: string;
  allowOvernight?: boolean;
  checkInteriorTimes?: boolean;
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
};

export function isTimeAvailable(
  value: string,
  options: TimeConstraints & { stepBase?: string },
): boolean;
export function commitTime(input: HTMLInputElement, value: string): void;
export function validateTime(input: HTMLInputElement, validationError?: string): void;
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
): () => void;
