import type { FieldFormat, FieldKind } from './field-format.mjs';

export function findFieldFormat(kind: FieldKind, source?: unknown): FieldFormat;
export function getFieldText(input: HTMLInputElement): string;
export function replaceFieldValue(input: HTMLInputElement, value: string): void;
export function connectFieldFormat(input: HTMLInputElement, format: FieldFormat): () => void;
export function connectNotation(kind: FieldKind, input: HTMLInputElement): (() => void) | undefined;
