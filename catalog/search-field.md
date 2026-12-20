# SearchField

Use a native search input with a separate button to clear just this query. Load
`components/search-field.css` (includes TextField) and [FormField](form-field.md) styles with the base.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="project-search">Search projects</label>
    <div class="s2g-search-field">
      <input
        class="s2g-text-field"
        id="project-search"
        name="q"
        type="search"
        placeholder="Project name"
      />
      <button type="button" aria-label="Clear project search">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
        </svg>
      </button>
    </div>
  </div>
</div>
<script>
  const search = document.getElementById('project-search');
  function clearSearch() {
    if (!search.value || search.readOnly || search.matches(':disabled')) return;
    search.focus();
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  }
  search.nextElementSibling.addEventListener('click', clearSearch);
  search.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
    if (search.value && !search.readOnly) {
      event.preventDefault();
      clearSearch();
    }
  });
</script>
```

- **Names** — Give the input a visible label. Localize the button name and identify the search it
  clears when there are several. Keep the button outside the label and use `type="button"`.
- **States** — The button is hidden for empty, read-only and disabled inputs. Keep a placeholder
  (a single space is enough) so `:placeholder-shown` tracks an empty value, including after reset.
- **Keyboard** — Tab from a filled input to the button and press Space or Enter. Escape in the
  input also clears the query. Focus returns to the input. Enter in the input retains native
  form submission. Listen for `input` to update results and announce counts with `role="status"`.
- **Layout** — Long queries scroll inside the input. Keep the reserved button space and set
  `min-inline-size: 0` on enclosing flex or grid items. Adjust `--s2g-control-height` on the
  wrapper or FormField to resize the input and clear target together.

## React

```tsx
import { useState } from 'react';
import { FormField, SearchField } from '@slop2gether/react';

export function ProjectSearch() {
  const [query, setQuery] = useState('');
  return (
    <FormField label="Search projects">
      <SearchField
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        clearLabel="Clear project search"
      />
    </FormField>
  );
}
```

The ref, native props and handlers target the input. Clearing calls `onChange` with an empty
value. Use `defaultValue` for uncontrolled editing. The default `clearLabel` is “Clear search”.
Call `preventDefault()` in `onKeyDown` to reserve Escape for another action.
