# ActiveFilters

Show the criteria currently narrowing a result set. Use one button per filter so the whole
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
      <button type="button" aria-label="Remove filter: Assigned to me">
        <span>Assigned to me</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
        </svg>
      </button>
    </li>
  </ul>
</div>
<script>
  const filters = document.getElementById('task-filters');
  filters.addEventListener('click', (event) => {
    const item = event.target.closest('button')?.parentElement;
    if (!item) return;
    const neighbor = item.nextElementSibling ?? item.previousElementSibling;
    const target = neighbor?.querySelector('button') ?? document.getElementById('task-search');
    target.focus();
    item.remove();
    if (!neighbor) filters.remove();
  });
</script>
```

- **Names** — Give the list a distinct name. Include the action and the full visible filter
  label in each button name. Include the field in the label if two values could look alike.
- **Keyboard** — Tab and Shift+Tab move between buttons. Enter or Space removes the focused
  filter. Move focus to the next filter, the previous one at the end, or a nearby search or
  filter control when the list empties.
- **States** — Remove the matching criterion from the query and update the results. Omit the
  list when empty. Announce changing result counts with `role="status"`.
- **Layout** — Filters wrap across rows. Keep the span so long labels can wrap beside the
  fixed-size icon. Adjust `--s2g-active-filters-gap` and `--s2g-active-filters-radius` locally.

## React

```tsx
import { useRef, useState } from 'react';
import { ActiveFilters, SearchField } from '@slop2gether/react';

export function TaskFilters() {
  const search = useRef<HTMLInputElement>(null);
  const [filters, setFilters] = useState([
    { id: 'status', label: 'Open' },
    { id: 'owner', label: 'Assigned to me' },
  ]);

  return (
    <>
      <SearchField ref={search} aria-label="Search tasks" placeholder="Search tasks" />
      <ActiveFilters
        aria-label="Active task filters"
        filters={filters}
        onRemove={(id) => setFilters(filters.filter((filter) => filter.id !== id))}
        emptyFocusRef={search}
      />
    </>
  );
}
```

Use a unique, stable string `id` per filter. `onRemove` receives that ID. Keep the
`emptyFocusRef` target mounted and focusable throughout removal. Localize the default
“Remove filter: …” with `removeLabel={(filter) => ...}`. Native props and the forwarded
ref target the list. When `filters` is empty, the component renders nothing.
