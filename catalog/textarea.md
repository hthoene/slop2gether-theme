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

## Grow with the text

Set `data-auto-grow="true"` to fit the content as lines wrap, are added or are removed.
The field scrolls internally at 16rem by default. Override `--s2g-textarea-max-height`
on the field or a parent to change the limit.

```html
<div data-s2g-theme="daylight" style="--s2g-textarea-max-height: 8rem">
  <label for="notes">Notes</label>
  <textarea class="s2g-textarea" id="notes" data-auto-grow="true" rows="3"></textarea>
</div>
```

In browsers with `field-sizing: content`, automatic sizing replaces `rows` and the resize handle.
Use `min-block-size` to reserve more than the minimum control height. Without browser support
or with auto-grow off, `rows` and manual resizing still work.

## Optional character count

With or without `maxlength`, append a counter ID to `aria-describedby`. Use the same
[counter markup and updates as TextField](text-field.md#optional-character-count) immediately
after the textarea. Read `textarea.value.length` so each line break counts once. The textarea
stylesheet includes the counter styles.

## React

```tsx
import { FormField, Textarea } from '@slop2gether/react';

<FormField label="Project summary (required)" hint="Explain what will change and who will benefit.">
  <Textarea name="summary" rows={4} required maxLength={40} characterCount={{ warnAt: 5 }} />
</FormField>;
```

Pass initial text with `defaultValue` or use `value` with `onChange` for controlled editing.
Use `readOnly` for a read-only draft. Pass a validation message to FormField via `error`.

Pass `autoGrow` to size the field automatically, with an optional local height limit.

```tsx
<Textarea aria-label="Notes" autoGrow style={{ '--s2g-textarea-max-height': '8rem' }} />
```

Pass `aria-disabled="true"` to lock editing while keeping the field focusable. Users can
select and copy the text, and the form still submits its value. React sets `readOnly`
automatically. In plain HTML, pair `aria-disabled="true"` with `readonly`.

Without `maxLength`, use `characterCount={{ entered: true }}` to show the current length.
To translate it, pass `characterCount={{ entered: n => t('characters', { count: n }) }}`
with your translation function `t`.
The count is available on focus without announcing each keystroke.

To count down, enable `characterCount` with a nonnegative integer `maxLength`. Omit
`characterCount` to keep the native limit alone. To localize the message, pass a function as
`characterCount` receiving the remaining count (zero at the limit, negative for overlong values).

Use `characterCount={{ warnAt: 5 }}` to warn with one to five characters left. Set `warnAt` to
a positive integer. The status announces the warning once on entry and the limit at zero.
For localization, pass a short `warning` string and a `format` function for the count and limit
messages in the same object.
