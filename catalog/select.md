# Select

Use a native select to choose from a predefined list in a compact space. For a few choices that
should all be visible, use [Radio](radio.md). This example shows a missing selection after submission.

Use [FormField](form-field.md) for the label and messages. Include its CSS with the control styles.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-form-field">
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
    <div class="s2g-form-field-hint" id="audience-hint">
      This controls who can read the summary.
    </div>
    <div class="s2g-form-field-error" id="audience-error">Choose who can read the summary.</div>
  </div>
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
import { FormField, Select } from '@slop2gether/react';

<FormField label="Audience (required)" hint="This controls who can read the summary.">
  <Select name="audience" defaultValue="" required>
    <option value="">Choose an audience</option>
    <option value="team">Team only</option>
    <option value="everyone">Everyone</option>
  </Select>
</FormField>;
```

Set `defaultValue` on the select for an initial choice or pass `value` with `onChange` for a
controlled selection. Pass a validation message to FormField via `error`.
