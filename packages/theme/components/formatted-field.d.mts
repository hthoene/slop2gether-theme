import type { FieldFormat, FieldKind } from './field-format.mjs';

export function findFieldFormat(kind: FieldKind, source?: unknown): FieldFormat;
export function getFieldText(input: HTMLInputElement): string;
export function replaceFieldValue(input: HTMLInputElement, value: string): void;
export function connectFieldFormat(
  input: HTMLInputElement,
  format: FieldFormat,
  /** The input already holds text in the shown format instead of a plain value. */
  typed?: boolean,
): () => void;
export function connectNotation(kind: FieldKind, input: HTMLInputElement): (() => void) | undefined;
