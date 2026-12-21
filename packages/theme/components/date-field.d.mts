export function isCalendarDate(value: string): boolean;
export function validateDateField(input: HTMLInputElement, error?: string): void;
export function connectDateField(
  input: HTMLInputElement,
  pickerLabel?: string,
  isDateDisabled?: (date: string) => boolean,
): () => void;
