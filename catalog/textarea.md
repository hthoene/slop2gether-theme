# Textarea

Use a native textarea for paragraphs or notes. For a single line, use [TextField](text-field.md).
This example keeps a draft visible after validation.

Use [FormField](form-field.md) for the label and messages. Include its CSS with the control styles.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="summary">Project summary (required)</label>
    <textarea
      class="s2g-textarea"
      id="summary"
      name="summary"
      rows="4"
      required
      aria-invalid="true"
      aria-describedby="summary-hint summary-error"
    >
Update the guide.</textarea>
    <div class="s2g-form-field-hint" id="summary-hint">
      Explain what will change and who will benefit.
    </div>
    <div class="s2g-form-field-error" id="summary-error">Add the intended audience.</div>
  </div>
</div>
```

- **Editing** — Match the visible label to a unique ID. Use `rows` for the initial height. Keep
  Enter for newlines, Tab for moving focus and the native resize handle for longer answers.
  A `readonly` value can be focused and copied. A `disabled` value skips focus and submission.
- **Validation** — Start with the hint alone. On failure, keep the text, mark the control invalid
  and describe the correction. Remove the error, its description ID and `aria-invalid` once valid.
- **Layout** — Let the label and messages wrap. Keep the hint outside the control so it stays
  visible while typing. The control fills its container and resizes along the block axis.

## React

```tsx
import { FormField, Textarea } from '@slop2gether/react';

<FormField label="Project summary (required)" hint="Explain what will change and who will benefit.">
  <Textarea name="summary" rows={4} required />
</FormField>;
```

Pass initial text with `defaultValue` or use `value` with `onChange` for controlled editing.
Use `readOnly` for a read-only draft. Pass a validation message to FormField via `error`.
