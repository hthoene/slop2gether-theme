export function isTimeRangeReversed(start: string, end: string): boolean;
export function getTimeRangeState(range: {
  start: string;
  end: string;
  allowOvernight?: boolean;
  minMinutes?: number;
  maxMinutes?: number;
}): 'orderError' | 'tooShort' | 'tooLong' | 'overnight' | null;
export function validateTime(input: HTMLInputElement, validationError?: string): void;
export function connectTimeField(
  input: HTMLInputElement,
  trigger: HTMLButtonElement,
  panel: HTMLElement,
): () => void;
