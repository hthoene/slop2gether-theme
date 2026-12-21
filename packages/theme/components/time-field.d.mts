export function isSameTime(left: string, right: string): boolean;
export function isTimeRangeReversed(start: string, end: string): boolean;
type TimeRangeOptions = {
  start: string;
  end: string;
  allowOvernight?: boolean;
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
): 'orderError' | 'tooShort' | 'tooLong' | 'overnight' | null;
export function getTimeRangeDetails(
  range: TimeRangeOptions & TimeConstraints & { stepBase?: { start: string; end: string } },
): { state: ReturnType<typeof getTimeRangeState>; durationMs: number | null };

export function isTimeAvailable(
  value: string,
  options: TimeConstraints & { stepBase?: string },
): boolean;
export function commitTime(input: HTMLInputElement, value: string): void;
export function validateTime(input: HTMLInputElement, validationError?: string): void;
export function connectTimeField(
  input: HTMLInputElement,
  trigger: HTMLButtonElement,
  panel: HTMLElement,
  onEdit?: (value: string) => void,
): () => void;
