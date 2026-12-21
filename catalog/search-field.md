# SearchField

Use a native search input with a separate button to clear just this query. Load
`components/search-field.css` (includes TextField) and [FormField](form-field.md) styles with the base.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="project-search">Search projects</label>
    <div class="s2g-search-field">
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <circle cx="7" cy="7" r="5" />
        <path d="m11 11 3.5 3.5" />
      </svg>
      <input
        class="s2g-text-field"
        id="project-search"
        name="q"
        type="search"
        aria-busy="false"
        aria-describedby="results"
        placeholder="Project name"
      />
      <button type="button" aria-label="Clear project search">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
        </svg>
      </button>
      <span id="results" role="status" class="s2g-search-results"><bdi>2 results</bdi></span>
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
  To lock a query while keeping it focusable and included in form submissions, pair
  `aria-disabled="true"` with `readonly` in HTML. React SearchField sets `readOnly` automatically
  for `aria-disabled={true}` or `aria-disabled="true"`. Users can still select and copy the query.
- **Results** — Link the status to the input with `aria-describedby` alongside any hint or
  error IDs. Update the same `bdi` after filtering, including “No results” for zero matches.
  Keep a single live region so each change is announced once. For local filtering omit `aria-busy`.
- **Loading** — For remote searches, keep `aria-busy` on the input even when idle to reserve
  space for the indicator. Set it to `true` while waiting and replace the count with “Searching…”.
  The status stays outside the busy input. The ring stays still with reduced motion. Leave the
  input and clear button enabled. Set `aria-busy` back to `false` when done and update the status
  with the current results. Ignore stale responses after edits or clearing.
  For a loading announcement alone, omit the `s2g-search-results` class and status description
  reference, and clear the message when idle.
- **Keyboard** — Tab from a filled, editable input to the button and press Space or Enter. Escape
  in the input also clears the query. Focus returns to the input. Enter in the input retains native
  form submission. Listen for `input` to update results.
- **Layout** — Long queries scroll inside the input. Keep the reserved button space and set
  `min-inline-size: 0` on enclosing flex or grid items. Adjust `--s2g-control-height` on the
  wrapper or FormField to resize the input and clear target together.

## React

```tsx
import { FormField, SearchField } from '@slop2gether/react';

type ProjectSearchProps = {
  query: string;
  pending: boolean;
  count: number;
  onSearch: (query: string) => void;
};

export function ProjectSearch({ query, pending, count, onSearch }: ProjectSearchProps) {
  return (
    <FormField label="Search projects">
      <SearchField
        name="q"
        value={query}
        resultCount={count}
        loading={pending}
        loadingMessage="Searching projects…"
        onChange={(event) => onSearch(event.target.value)}
        clearLabel="Clear project search"
      />
    </FormField>
  );
}
```

The ref, native props and handlers target the input. Clearing calls `onChange` with an empty
value. Use `defaultValue` for uncontrolled editing. The default `clearLabel` is “Clear search”.
Pass `loading` as a boolean throughout the request cycle, including `false` while idle. It controls
the indicator, the input's `aria-busy` and the live announcement. Localize `loadingMessage`
(default “Searching…”). Omit `loading` to keep the space available for text.
Call `preventDefault()` in `onKeyDown` to reserve Escape for another action.

Pass `resultCount` to show the count below the input and announce changes. By default the field
reports “No results”, “1 result” or “2 results” and so on. Use the `formatResults` callback to
localize the full message, including zero. Keep the last count supplied while loading. The field
shows and announces `loadingMessage` in its place until the new count is ready.
