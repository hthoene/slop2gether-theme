import type { FieldFormat } from './field-format.mjs';

type Direction = 'stepDown' | 'stepUp';

export const numberFieldTexts: { invalidFormat: (example: string) => string };
export function canStepNumber(input: HTMLInputElement, direction: Direction): boolean;
export function stepNumber(input: HTMLInputElement, direction: Direction): void;
export function numberKeyboard(limits: {
  min?: number | string;
  step?: number | string;
}): 'numeric' | 'decimal' | undefined;
export function connectNumberFormat(
  input: HTMLInputElement,
  format?: FieldFormat,
  message?: (example: string) => string,
  typed?: boolean,
): { validate: () => void; disconnect: () => void };
export function connectNumberField(
  input: HTMLInputElement,
  decrease?: HTMLButtonElement | null,
  increase?: HTMLButtonElement | null,
): () => void;
export function updateNumberField(input: HTMLInputElement): void;
