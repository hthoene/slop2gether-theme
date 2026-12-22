# ContactPicker

Use a searchable directory to choose people by name or role. Keep the chosen names in
reach while filtering. Use [RecipientField](recipient-field.md) for email addresses
outside the directory. Load the base and `contact-picker.css` or the whole theme.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-contact-picker" role="group" aria-label="Stage crew">
    <div class="s2g-search-field">
      <input
        class="s2g-text-field"
        type="search"
        aria-label="Search crew"
        placeholder="Search crew"
      />
      <button type="button" aria-label="Clear search">×</button>
      <span class="s2g-search-results" role="status">1 contact · 1 selected</span>
    </div>
    <ul class="s2g-active-filters" role="list" aria-label="Selected contacts">
      <li>
        <button type="button" aria-label="Remove Kit Moss">
          <span dir="auto">Kit Moss</span>
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
            <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
          </svg>
        </button>
      </li>
    </ul>
    <div class="s2g-contact-results">
      <label>
        <span class="s2g-avatar" aria-hidden="true">KM</span>
        <span><strong>Kit Moss</strong><span>River stage sound</span></span>
        <input type="checkbox" class="s2g-checkbox" value="kit" checked />
      </label>
    </div>
  </div>
</div>
```

Wire [SearchField](search-field.md) to filter visible labels and update the status.
Keep selected IDs separately. Sync [Checkbox](checkbox.md) rows and removable
[ActiveFilters](active-filters.md) on every change. Replace the empty list with a short instruction in a span.
Use [Radio](radio.md) inputs with a shared unique group name for single selection.

## React

```tsx
import { useState } from 'react';
import { ContactPicker } from '@slop2gether/react/contact-picker';

export function StageCrew() {
  const [crew, setCrew] = useState(['kit']);
  return (
    <ContactPicker
      label="Stage crew"
      contacts={[
        { id: 'kit', name: 'Kit Moss', detail: 'River stage sound' },
        { id: 'mara', name: 'Mara Hill', detail: 'Stage manager' },
      ]}
      multiple
      value={crew}
      onValueChange={setCrew}
    />
  );
}
```

- **Selection** — Supply the full directory with unique stable IDs and distinguishable
  names. Send the controlled array of selected IDs to the application, including people
  outside the current results. Omit `multiple` for zero or one ID. Choosing another
  radio replaces the selection. Removing the last name returns focus to search.
- **Search** — Each word must match the name or optional detail, ignoring case and
  accents. Escape in a nonempty field clears only the query. Tab reaches the controls,
  Space toggles a checkbox and arrow keys move between radio choices.
- **Adaptation** — Set `label` for the group. Localize `hint`, `selectedLabel`, `searchLabel`,
  `clearLabel`, `removeLabel(name)` and `formatResults(count, selected)`. Other props and
  the ref target the group div. Set `--s2g-contact-picker-height` to cap the result list.
