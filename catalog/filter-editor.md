# FilterEditor

Use this editor above a [DataTable](data-table.md) when people need several conditions on
the same or different columns. Keep simple searches and fixed filters directly available
when they cover the task. Use [ActiveFilters](active-filters.md) to summarize existing choices.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-filter-editor" role="group" aria-label="Filter print jobs">
    <div class="s2g-filter-bar">
      <div class="s2g-segmented-control" role="radiogroup" aria-label="Match rules">
        <label><input type="radio" name="match" value="all" checked />Match all</label>
        <label><input type="radio" name="match" value="any" />Match any</label>
      </div>
      <span role="status">3 of 10 jobs</span>
    </div>
    <div class="s2g-filter-rules">
      <div class="s2g-filter-rule" role="group" aria-label="Rule 1">
        <div>
          <select class="s2g-select" aria-label="Field">
            <option value="copies">Copies</option>
            <option value="title">Print</option>
          </select>
        </div>
        <div>
          <select class="s2g-select" aria-label="Comparison">
            <option value="min">at least</option>
            <option value="under">under</option>
          </select>
        </div>
        <div>
          <input class="s2g-text-field" type="number" aria-label="Value" value="150" />
        </div>
        <button type="button" class="s2g-button s2g-icon-button" aria-label="Remove rule 1">
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>
    <div class="s2g-filter-bar">
      <button type="button" class="s2g-button">Add rule</button>
    </div>
  </div>
</div>
<script type="module">
  import { connectSelect } from '@slop2gether/theme/components/select.mjs';

  document.querySelectorAll('.s2g-filter-editor select').forEach((select) => connectSelect(select));
</script>
```

- In HTML, wire the buttons and controls to application state. Give each editor a distinct
  radio group name. Connect each added [Select](select.md) and disconnect it on removal.
  Keep the three control wrappers so themed menus stay in their grid cells.
- Use Tab between controls and arrow keys within the [SegmentedControl](segmented-control.md).
  Open a menu with Space, choose with arrows and Enter or dismiss with Escape.
  Focus the new field after adding a rule. On removal focus the next field, the previous
  one at the end, or Add rule when empty.
- Update the count and rows together. Keep the editor available with no matches.
  Ignore blank rules in both modes and show every row when no conditions are complete.
- Set `--s2g-filter-gap` to adjust spacing within and between rules (default `--s2g-space-2`).
  Rules wrap based on available width.

## React

```tsx
import { useState } from 'react';
import { FilterEditor, type FilterGroup } from '@slop2gether/react';

const fields = [
  {
    value: 'ink',
    label: 'Ink',
    comparisons: [
      { value: 'is', label: 'is' },
      { value: 'exclude', label: 'is not' },
    ],
    options: ['Blue', 'Moss', 'Red'].map((value) => ({ value, label: value })),
  },
];

function InkFilter() {
  const [filter, setFilter] = useState<FilterGroup>({ match: 'any', rules: [] });
  const rules = filter.rules.filter((rule) => rule.value);
  const inks = ['Blue', 'Red', 'Moss', 'Blue'];
  const visible = inks.filter((ink) => {
    const test = ({ comparison, value }: (typeof rules)[number]) =>
      comparison === 'is' ? ink === value : ink !== value;
    return !rules.length || (filter.match === 'all' ? rules.every(test) : rules.some(test));
  });
  return (
    <FilterEditor
      aria-label="Filter jobs by ink"
      fields={fields}
      value={filter}
      onValueChange={setFilter}
      result={`${visible.length} of ${inks.length} jobs`}
    />
  );
}
```

Pass a controlled `FilterGroup`. Keep rule IDs unique and stable and use the IDs supplied
for new rules. Each rule must reference an available field and comparison. Give each field
at least one comparison. Adding a rule starts with the first field. Changing the field selects
its first comparison and clears the value. Changing the comparison or match mode keeps values.

Use unique nonempty values for each set of choices. Supply `options` for a themed list or
`type` for a text or number input (default text). Rule values are strings, including numbers.
Use `placeholder` for a field hint. The application defines comparisons and provides the
optional live `result`. Translate `labels` with `match`, `all`, `any`, `field`, `comparison`,
`value`, `add`, `clear` and the one-based `rule` and `remove` label functions.
