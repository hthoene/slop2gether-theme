'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { DataTable } from './data-table.js';
import { useTexts } from './language.js';

export type BudgetComparisonRow = {
  id: string;
  label: string;
  cost: number;
  budget?: number | null;
};

export const budgetComparisonTexts = {
  project: 'Project',
  cost: 'Cost',
  budget: 'Budget',
  balance: 'Balance',
  left: 'left',
  over: 'over',
  exact: 'on budget',
  unset: 'Not set',
  total: 'Total cost',
};

export type BudgetComparisonProps = Omit<ControlProps<'div'>, 'children'> & {
  caption: string;
  rows: readonly BudgetComparisonRow[];
  format: (amount: number) => string;
  labels?: Partial<typeof budgetComparisonTexts>;
  renderBudget?: (row: BudgetComparisonRow, formatted: string) => ReactNode;
};

function comparisonRow(
  row: BudgetComparisonRow,
  text: typeof budgetComparisonTexts,
  format: BudgetComparisonProps['format'],
  renderBudget: BudgetComparisonProps['renderBudget'],
) {
  const { id, label, cost, budget } = row;
  const amount = budget == null ? text.unset : format(budget);
  const balance = budget == null ? null : budget - cost;
  return (
    <tr key={id}>
      <th scope="row">{label}</th>
      <td data-numeric="">{format(cost)}</td>
      <td data-numeric="">{renderBudget ? renderBudget(row, amount) : amount}</td>
      <td data-numeric="" data-over={(balance !== null && balance < 0) || undefined}>
        <span aria-live="polite" aria-atomic="true">
          {balance === null ? (
            '—'
          ) : (
            <>
              {format(Math.abs(balance))}{' '}
              <small>{balance < 0 ? text.over : balance > 0 ? text.left : text.exact}</small>
            </>
          )}
        </span>
      </td>
    </tr>
  );
}

export const BudgetComparison = forwardRef<HTMLDivElement, BudgetComparisonProps>(
  function BudgetComparison(
    { caption, rows, format, labels, renderBudget, className, ...props },
    ref,
  ) {
    const text = useTexts('BudgetComparison', budgetComparisonTexts, labels);
    return (
      <div {...props} className={classes('s2g-budget-comparison', className)} ref={ref}>
        <DataTable compact caption={caption}>
          <thead>
            <tr>
              <th scope="col">{text.project}</th>
              <th scope="col" data-numeric="">
                {text.cost}
              </th>
              <th scope="col" data-numeric="">
                {text.budget}
              </th>
              <th scope="col" data-numeric="">
                {text.balance}
              </th>
            </tr>
          </thead>
          <tbody>{rows.map((row) => comparisonRow(row, text, format, renderBudget))}</tbody>
          <tfoot>
            <tr>
              <th scope="row">{text.total}</th>
              <td data-numeric="" colSpan={3}>
                <span role="status">{format(rows.reduce((sum, row) => sum + row.cost, 0))}</span>
              </td>
            </tr>
          </tfoot>
        </DataTable>
      </div>
    );
  },
);
