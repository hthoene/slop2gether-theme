export function isSameTime(left: string, right: string): boolean;
export function isTimeRangeReversed(start: string, end: string): boolean;
type TimeRangeOptions = {
  start: string;
  end: string;
  allowOvernight?: boolean;
  minMinutes?: number;
  maxMinutes?: number;
};

export function getTimeRangeState(
  range: TimeRangeOptions,
): 'orderError' | 'tooShort' | 'tooLong' | 'overnight' | null;
export function getTimeRangeDetails(
  range: TimeRangeOptions & {
    min?: string;
    max?: string;
    step?: number | 'any';
    stepBase?: { start: string; end: string };
    disabledTimes?: readonly string[];
  },
): { state: ReturnType<typeof getTimeRangeState>; durationMs: number | null };

export function validateTime(input: HTMLInputElement, validationError?: string): void;
export function connectTimeField(
  input: HTMLInputElement,
  trigger: HTMLButtonElement,
  panel: HTMLElement,
): () => void;
