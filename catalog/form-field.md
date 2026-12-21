# FormField

Pair one [TextField](text-field.md), [PasswordField](password-field.md), [SearchField](search-field.md),
[FileInput](file-input.md), [Textarea](textarea.md) or [Select](select.md) with a visible label and
optional instructions and errors. Load
`components/form-field.css` alongside the base and the chosen control's CSS. This example shows
a conflict after saving a project.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="slug">Project address (required)</label>
    <input
      class="s2g-text-field"
      id="slug"
      name="slug"
      type="text"
      value="garden"
      required
      aria-invalid="true"
      aria-describedby="slug-hint slug-error"
    />
    <div class="s2g-form-field-hint" id="slug-hint">Use lowercase letters and hyphens.</div>
    <div class="s2g-form-field-error" id="slug-error">This address is taken. Try garden-club.</div>
  </div>
</div>
```

- **Label** — Match `for` to a unique control ID. Name the value and indicate required fields
  in text as well as with the native `required` attribute.
- **Help** — Keep instructions visible during editing. Include only existing message IDs in
  `aria-describedby`, separated by spaces. Omit the attribute when there are no descriptions.
- **Validation** — Start without an error. On failure, keep every entry and selection, set
  `aria-invalid="true"` and explain what went wrong and how to fix it. Add the error ID after
  any hint ID. When valid, remove the error, its reference and the invalid state together.
- **Multiple errors** — Use a single `ul.s2g-form-field-error` with the error ID and one `li`
  per message. Remove each message as the user fixes the corresponding issue.
- **Focus** — Keep native Tab order and label activation. After a failed submission, focus the
  first invalid control or the [ErrorSummary](error-summary.md) once the messages are rendered.
  Avoid moving focus during editing.
- **Layout** — Labels and messages wrap to the available width. Leave room for multiple lines.
  Adjust `--s2g-space-2` on the wrapper to change the gap.

## React

```tsx
import { FormField, TextField } from '@slop2gether/react';

export function ProjectAddress({ error }: { error?: string | readonly string[] }) {
  return (
    <FormField
      label="Project address (required)"
      hint="Use lowercase letters and hyphens."
      error={error}
    >
      <TextField name="slug" required defaultValue="garden" />
    </FormField>
  );
}
```

Pass one control directly as the child. FormField uses the child's ID or generates one, appends
message IDs to any existing descriptions and marks the control invalid while errors remain.
Pass a string or an array of strings to `error`. One message appears as plain text, multiple
messages appear as a list and an empty array clears the error.
Put the control ref, native attributes and handlers on the child. The FormField ref and extra
attributes target the wrapper.

Keep the same child and key when updating `error`. For controlled fields, keep the current
`value` in state through validation. For uncontrolled fields, leave the form mounted and reset it
only after a successful save.
