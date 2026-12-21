export function isTimeRangeReversed(start: string, end: string): boolean;
export function validateTime(input: HTMLInputElement, validationError?: string): void;
export function connectTimeField(
  input: HTMLInputElement,
  trigger: HTMLButtonElement,
  panel: HTMLElement,
): () => void;
