'use client';

import { forwardRef } from 'react';
import { FormField } from './form-field.js';
import { TextField, type TextFieldProps } from './text-field.js';
import { useTexts } from './language.js';

export const pageRangeFieldTexts = {
  nothingAvailable: 'Nothing is available to select.',
  empty: 'Enter a number or range.',
  invalid: 'Use commas between entries and a dash for ranges.',
  outOfRange: (count: number) => `Use numbers from 1 to ${count}.`,
  reversed: (start: number, end: number) => `Use ${end}–${start} instead of ${start}–${end}.`,
};

export function parsePageRange(value: string, count: number, texts = pageRangeFieldTexts) {
  const invalid = (error: string) => ({ error, includes: () => false });
  if (!Number.isSafeInteger(count) || count < 1) return invalid(texts.nothingAvailable);
  if (!value.trim()) return invalid(texts.empty);

  const ranges: [number, number][] = [];
  for (const part of value.split(',')) {
    const match = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/.exec(part.trim());
    if (!match) return invalid(texts.invalid);
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < 1 || start > count || end > count) {
      return invalid(texts.outOfRange(count));
    }
    if (start > end) return invalid(texts.reversed(start, end));
    ranges.push([start, end]);
  }

  return {
    error: null,
    includes: (number: number) =>
      Number.isInteger(number) && ranges.some(([start, end]) => number >= start && number <= end),
  };
}

export type PageRangeFieldProps = Omit<
  TextFieldProps,
  'type' | 'defaultValue' | 'value' | 'characterCount'
> & {
  label: string;
  count: number;
  value: string;
  labels?: Partial<typeof pageRangeFieldTexts>;
};

export const PageRangeField = forwardRef<HTMLInputElement, PageRangeFieldProps>(
  function PageRangeField({ label, count, value, labels, ...props }, ref) {
    const texts = useTexts('PageRangeField', pageRangeFieldTexts, labels);
    const { error } = parsePageRange(value, count, texts);
    return (
      <FormField className="s2g-page-range-field" aria-live="polite" label={label} error={error}>
        <TextField
          dir="ltr"
          autoComplete="off"
          spellCheck={false}
          placeholder={count >= 5 ? '1, 3–5' : '1'}
          {...props}
          ref={ref}
          value={value}
        />
      </FormField>
    );
  },
);
