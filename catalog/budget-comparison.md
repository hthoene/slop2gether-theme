# BudgetComparison

Compare the cost, budget and remaining funds of several projects in one currency. Name the
currency in the caption and format every amount consistently. Use explicit words for amounts
left, over or exactly on budget. A missing budget has no balance. A zero budget is a real limit.
The total includes every cost, even when only some projects have a budget.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/budget-comparison.css`.
Use a compact [DataTable](data-table.md) with scoped headers. Keep project names above the
three figures on narrow screens. Update the balance and total when the source changes.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-budget-comparison">
    <div class="s2g-table-scroll" role="region" aria-labelledby="materials" tabindex="0">
      <table class="s2g-data-table" data-compact>
        <caption id="materials">
          Materials (USD)
        </caption>
        <thead>
          <tr>
            <th scope="col">Project</th>
            <th scope="col" data-numeric>Cost</th>
            <th scope="col" data-numeric>Budget</th>
            <th scope="col" data-numeric>Balance</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Tool wall</th>
            <td data-numeric>$201.40</td>
            <td data-numeric>$200.00</td>
            <td data-numeric data-over>
              <span aria-live="polite" aria-atomic="true">$1.40 <small>over</small></span>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total cost</th>
            <td data-numeric colspan="3"><span role="status">$201.40</span></td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</div>
```

## React

```tsx
import { BudgetComparison } from '@slop2gether/react/budget-comparison';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function Materials() {
  return (
    <BudgetComparison
      caption="Materials (USD)"
      format={(cents) => usd.format(cents / 100)}
      rows={[
        { id: 'wall', label: 'Tool wall', cost: 20140, budget: 20000 },
        { id: 'cart', label: 'Rolling cart', cost: 30020, budget: 35000 },
        { id: 'jig', label: 'Saw jig', cost: 0 },
      ]}
    />
  );
}
```

Use a stable unique `id` and integer minor units for `cost` and `budget`. Omit `budget` or
pass `null` for an unset limit. Supply `format` to convert minor units to currency text.
Translate `project`, `cost`, `budget`, `balance`, `left`, `over`, `exact`, `unset` and `total`
through `labels`. The ref and native div props target the wrapper.

For inline editing, pass `renderBudget(row, formatted)` and label each field with the project
and currency. Keep drafts separate from committed amounts. In the
[workshop workbook](../examples/gallery/workshop-workbook.tsx), enter an amount and press
Enter or leave the field to apply it. Escape cancels the draft. Clear the field to remove a budget.
