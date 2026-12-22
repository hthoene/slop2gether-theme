import { forwardRef } from 'react';
import { FormField } from './form-field.js';
import { TextField, type TextFieldProps } from './text-field.js';

export function parsePageRange(value: string, count: number) {
  const invalid = (error: string) => ({ error, includes: () => false });
  if (!Number.isSafeInteger(count) || count < 1) return invalid('Nothing is available to select.');
  if (!value.trim()) return invalid('Enter a number or range.');

  const ranges: [number, number][] = [];
  for (const part of value.split(',')) {
    const match = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/.exec(part.trim());
    if (!match) return invalid('Use commas between entries and a dash for ranges.');
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < 1 || start > count || end > count) {
      return invalid(`Use numbers from 1 to ${count}.`);
    }
    if (start > end) return invalid(`Use ${end}–${start} instead of ${start}–${end}.`);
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
};

export const PageRangeField = forwardRef<HTMLInputElement, PageRangeFieldProps>(
  function PageRangeField({ label, count, value, ...props }, ref) {
    const { error } = parsePageRange(value, count);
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
