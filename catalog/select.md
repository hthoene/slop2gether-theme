# Select

Use a native select to choose from a predefined list in a compact space. For a few choices that
should all be visible, use [Radio](radio.md). This example shows a missing selection after submission.

```html
<div data-s2g-theme="keynote" style="min-inline-size: 0; overflow-wrap: anywhere">
  <label for="audience">Audience (required)</label>
  <select
    class="s2g-select"
    id="audience"
    name="audience"
    required
    aria-invalid="true"
    aria-describedby="audience-hint audience-error"
  >
    <option value="">Choose an audience</option>
    <option value="team">Team only</option>
    <option value="everyone">Everyone</option>
  </select>
  <div id="audience-hint">This controls who can read the summary.</div>
  <div id="audience-error" style="color: var(--s2g-danger)">Choose who can read the summary.</div>
</div>
```

- **Selection** — Match the visible label to a unique ID. Give each option a stable value.
  An empty first value keeps the required dropdown invalid until the user chooses. Preserve native
  Tab, arrow keys, type-ahead and the platform picker. Disabled controls skip focus and submission.
- **Validation** — Start with the hint alone. After failure, preserve other entries and explain
  what to select. Once valid, remove the error, its description ID and `aria-invalid`.
- **Layout** — Let labels and messages wrap. A closed native dropdown can truncate long text.
  Put distinguishing words first and keep longer explanations in the associated hint.

## React

```tsx
import { Select } from '@slop2gether/react/select';

<>
  <label htmlFor="audience">Audience (required)</label>
  <Select id="audience" name="audience" defaultValue="" required aria-describedby="audience-hint">
    <option value="">Choose an audience</option>
    <option value="team">Team only</option>
    <option value="everyone">Everyone</option>
  </Select>
  <div id="audience-hint">This controls who can read the summary.</div>
</>;
```

Set `defaultValue` on the select for an initial choice or pass `value` with `onChange` for a
controlled selection. Associate errors as in HTML.
