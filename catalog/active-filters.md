# ActiveFilters

Show the criteria currently narrowing a result set. Use one button per removable filter so the
label and the cross activate the same action. Load `components/active-filters.css` with the base.

```html
<div data-s2g-theme="daylight">
  <label>Search tasks <input id="task-search" type="search" /></label>
  <ul class="s2g-active-filters" role="list" aria-label="Active task filters" id="task-filters">
    <li>
      <button type="button" aria-label="Remove filter: Open">
        <span>Open</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
        </svg>
      </button>
    </li>
    <li>
      <span data-fixed>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <rect x="3" y="7" width="10" height="7" rx="1.5" />
          <path d="M5 7V5a3 3 0 0 1 6 0v2" />
        </svg>
        <span>Fixed: Design team</span>
      </span>
    </li>
    <li>
      <button type="button" aria-label="Remove filter: Assigned to me">
        <span>Assigned to me</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
        </svg>
      </button>
    </li>
    <li role="none">
      <button type="button" data-clear-all>Clear optional filters</button>
    </li>
  </ul>
</div>
<script>
  const filters = document.getElementById('task-filters');
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const removable = Array.from(filters.querySelectorAll('button:not([data-clear-all])'));
    if (button.hasAttribute('data-clear-all')) {
      for (const filter of removable) filter.parentElement.remove();
    } else {
      const index = removable.indexOf(button);
      const neighbor = removable[index + 1] ?? removable[index - 1];
      button.parentElement.remove();
      if (neighbor) {
        neighbor.focus();
        return;
      }
    }
    document.getElementById('task-search').focus();
    filters.querySelector('[data-clear-all]')?.parentElement.remove();
    if (!filters.children.length) filters.remove();
  });
</script>
```

- **Names** — Give the list a distinct name. Include the action and the full visible filter
  label in each button name. Include the field in the label if two values could look alike.
- **Fixed filters** — Use static text with `data-fixed`. Include the fixed status in the text
  so it is available without the lock icon. Keep these criteria in the query when clearing.
- **Read-only lists** — Replace each optional button with a `<span data-readonly dir="auto">`
  containing its label. Keep fixed labels and the disclosure button. Omit the clear button.
- **Locked lists** — Set `aria-disabled="true"` on the list and each removal and clear button.
  Keep those buttons focusable and ignore activation. Use `aria-disabled="false"` on the
  disclosure so people can still inspect hidden filters.
- **Long lists** — Place a button with `aria-expanded` inside a `<li role="none">` after the
  initial filters. Include the number of hidden filters in its collapsed label. Insert the extra
  filters after the button when expanded. Keep the full set in the query and clear all optional
  filters even when some are hidden.
- **Keyboard** — Tab and Shift+Tab move between buttons. Enter or Space activates a button.
  After removal, focus the next removable filter or the previous one at the end. Include a filter
  that just became visible. Skip fixed filters and the clear button. Focus the disclosure if
  all remaining removable filters are hidden. Return focus to the search or filter control after
  clearing or removing the last optional filter.
- **States** — Update the query and results after removal. Hide the clear button when only fixed
  filters remain. Omit an empty list. Announce changing result counts with `role="status"`.
- **Layout** — Filters wrap across rows. Keep the span so long labels can wrap beside the
  fixed-size icon. Adjust `--s2g-active-filters-gap` and `--s2g-active-filters-radius` locally.

## React

```tsx
import { useRef, useState } from 'react';
import { type ActiveFilter, ActiveFilters, SearchField } from '@slop2gether/react';

export function TaskFilters() {
  const search = useRef<HTMLInputElement>(null);
  const [filters, setFilters] = useState<ActiveFilter[]>([
    { id: 'status', label: 'Open' },
    { id: 'team', label: 'Design team', fixed: true },
    { id: 'owner', label: 'Assigned to me' },
  ]);

  return (
    <>
      <SearchField ref={search} aria-label="Search tasks" placeholder="Search tasks" />
      <ActiveFilters
        aria-label="Active task filters"
        filters={filters}
        maxVisible={2}
        onRemove={(id) => setFilters(filters.filter((filter) => filter.id !== id))}
        onClearAll={setFilters}
        emptyFocusRef={search}
      />
    </>
  );
}
```

Use a unique, stable string `id` per filter. `onRemove` receives that ID. Mark permanent
criteria with `fixed: true`. Pass `onClearAll` to show a clear button while any filter is
removable. It receives the remaining fixed filters in order (an empty array if none are fixed)
without calling `onRemove`. Store that array and reset any separate search terms.

Set `aria-disabled` to `true` or `"true"` to keep removal and clearing actions focusable without
calling either callback, moving focus or collapsing the list. The disclosure stays available.
Set `readOnly` to hide removal and clearing actions while keeping the disclosure available.
Only fixed filters retain their lock and fixed label. Switching modes preserves the expanded state.

Set `maxVisible` to a positive integer to show the first few filters in order, counting fixed
filters too. Omit it to show the full list. The toggle appears only when the limit is exceeded.
Use `moreLabel(count)` to translate “Show 3 more filters” and `collapseLabel` for “Show fewer filters”.
Clearing the list also resets the expanded state.

Use `fixedLabel` and `removeLabel` to format “Fixed: …” and “Remove filter: …” from each filter.
`clearAllLabel` overrides “Clear optional filters” or, without fixed filters, “Clear all filters”.
Keep the `emptyFocusRef` target mounted and focusable throughout removal. Native props and the
forwarded ref target the list. When `filters` is empty, the component renders nothing.
