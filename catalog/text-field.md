# TextField

Use a single-line input for a short value. Use a textarea for paragraphs. This example shows a
required field after an unsuccessful submission.

Use [FormField](form-field.md) for the label and messages. Include its CSS with the control styles.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="project-name">Project name (required)</label>
    <input
      class="s2g-text-field"
      id="project-name"
      name="projectName"
      type="text"
      required
      aria-invalid="true"
      aria-describedby="project-name-error"
    />
    <div class="s2g-form-field-error" id="project-name-error">Enter a project name.</div>
  </div>
</div>
```

- **Label** — Match the label's `for` to a unique input ID. Keep the label visible during editing.
  A placeholder can show a sample value but disappears as the user types.
- **Editing** — Choose the native type that fits the value, such as `email` for an address. Preserve
  Tab navigation, cursor keys, selection, paste and native form submission. Use `readonly` for a
  value users can still focus and copy. A `disabled` field skips focus and form submission.
- **Validation** — Start without an error. On validation failure, keep the value, mark the field
  invalid and describe the fix in text. Focus the first invalid field after submission. Once valid,
  remove the error, its ID from `aria-describedby` and `aria-invalid`. Keep any hint IDs.

## React

```tsx
import { FormField, TextField } from '@slop2gether/react';

<FormField label="Project name (required)">
  <TextField id="project-name" name="projectName" required />
</FormField>;
```

The default type is `text`. Pass `defaultValue` for an initial value or `value` with `onChange`
for controlled editing. Pass optional `hint` and `error` messages to FormField.
