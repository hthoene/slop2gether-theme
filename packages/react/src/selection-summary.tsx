'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';

export type SelectionSummaryColumn = {
  id: string;
  label: string;
  values: readonly (number | string | null | undefined)[];
  format?: (value: number) => string;
};

export const selectionSummaryTexts = {
  selection: 'Selection',
  count: 'Count',
  sum: 'Sum',
  average: 'Average',
  empty: 'Select numeric cells to see totals and averages.',
};

export type SelectionSummaryProps = Omit<ControlProps<'div'>, 'children'> & {
  columns: readonly SelectionSummaryColumn[];
  labels?: Partial<typeof selectionSummaryTexts>;
};

function summaryRow(
  { id, label, values, format }: SelectionSummaryColumn,
  decimal: Intl.NumberFormat,
) {
  const print = format ?? decimal.format;
  let count = 0;
  let sum = 0;
  for (const value of values) {
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    count++;
    sum += value;
  }
  if (!count) return null;
  return (
    <tr key={id}>
      <th scope="row">{label}</th>
      <td>{count}</td>
      <td>{print(sum)}</td>
      <td>{print(sum / count)}</td>
    </tr>
  );
}

export const SelectionSummary = forwardRef<HTMLDivElement, SelectionSummaryProps>(
  function SelectionSummary({ columns, labels, className, ...props }, ref) {
    const text = useTexts('SelectionSummary', selectionSummaryTexts, labels);
    const decimal = new Intl.NumberFormat(useLocale() ?? 'en-US');
    const rows = columns.map((column) => summaryRow(column, decimal)).filter(Boolean);
    return (
      <div
        aria-live="polite"
        aria-atomic="true"
        {...props}
        className={classes('s2g-selection-summary', className)}
        ref={ref}
      >
        {rows.length ? (
          <table aria-label={text.selection}>
            <thead>
              <tr>
                <th scope="col">{text.selection}</th>
                <th scope="col">{text.count}</th>
                <th scope="col">{text.sum}</th>
                <th scope="col">{text.average}</th>
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
        ) : (
          text.empty
        )}
      </div>
    );
  },
);
