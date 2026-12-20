# Textarea

Use a native textarea for paragraphs or notes. For a single line, use [TextField](text-field.md).
This example keeps a draft visible after validation.

```html
<div data-s2g-theme="daylight" style="min-inline-size: 0; overflow-wrap: anywhere">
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
  <div id="summary-hint">Explain what will change and who will benefit.</div>
  <div id="summary-error" style="color: var(--s2g-danger)">Add the intended audience.</div>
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
import { Textarea } from '@slop2gether/react/textarea';

<>
  <label htmlFor="summary">Project summary (required)</label>
  <Textarea id="summary" name="summary" rows={4} required aria-describedby="summary-hint" />
  <div id="summary-hint">Explain what will change and who will benefit.</div>
</>;
```

Pass initial text with `defaultValue` or use `value` with `onChange` for controlled editing.
Use `readOnly` for a read-only draft. Associate errors as in HTML.
