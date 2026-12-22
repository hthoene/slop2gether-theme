import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type SelectionSummaryColumn = {
  id: string;
  label: string;
  values: readonly (number | string | null | undefined)[];
  format?: (value: number) => string;
};

const defaults = {
  selection: 'Selection',
  count: 'Count',
  sum: 'Sum',
  average: 'Average',
  empty: 'Select numeric cells to see totals and averages.',
};

export type SelectionSummaryProps = Omit<ControlProps<'div'>, 'children'> & {
  columns: readonly SelectionSummaryColumn[];
  labels?: Partial<typeof defaults>;
};

const decimal = new Intl.NumberFormat('en-US');

function summaryRow({ id, label, values, format = decimal.format }: SelectionSummaryColumn) {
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
      <td>{format(sum)}</td>
      <td>{format(sum / count)}</td>
    </tr>
  );
}

export const SelectionSummary = forwardRef<HTMLDivElement, SelectionSummaryProps>(
  function SelectionSummary({ columns, labels, className, ...props }, ref) {
    const text = { ...defaults, ...labels };
    const rows = columns.map(summaryRow).filter(Boolean);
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
