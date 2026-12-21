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
- **Narrow layouts** — Put the label immediately before the input or wrap it around the input
  so long words can break. Set `min-inline-size: 0` on any enclosing flex or grid item and
  `overflow-wrap: anywhere` on hints and errors. Keep the input single-line so a long value
  scrolls inside the field as the caret moves.
- **Editing** — Choose the native type that fits the value, such as `email` for an address. Preserve
  Tab navigation, cursor keys, selection, paste and native form submission. Use `readonly` for a
  value users can still focus and copy. A `disabled` field skips focus and form submission.
- **Validation** — Start without an error. On validation failure, keep the value, mark the field
  invalid and describe the fix in text. Focus the first invalid field after submission. Once valid,
  remove the error, its ID from `aria-describedby` and `aria-invalid`. Keep any hint IDs.

## Optional character count

Append the counter ID to `aria-describedby` alongside any hint and error IDs. Place this
sibling after the input, outside the label.

```html
<span class="s2g-character-count" id="project-name-count">
  <span role="status" dir="auto"></span>
  <span dir="auto" aria-live="off">20 characters left</span>
</span>
```

Update the count on initialization, input, programmatic edits and after a form reset. Without
`maxlength`, show `input.value.length` in the non-live span and omit the status. This counts
UTF-16 code units like the native limit, so some emoji use two or more.

With `maxlength`, subtract `input.value.length` from `input.maxLength`.
Update the non-live span while space remains. At zero, clear it, set `data-limit="true"` on the
counter and put “Character limit reached” in the status. Clear the status and attribute when
space returns. This keeps the count available on focus without announcing every keystroke.
Reaching the limit is valid. For an overlong imported value, show how much to remove.

For an early warning, set `data-warning="true"` on the counter while the remaining count is
positive and at or below your threshold. Put “Near limit” in the status only when entering this
range. Keep the changing count in the non-live span with a leading separator such as “ · ”.
Clear the warning and separator when leaving the range, including at the limit.

## React

```tsx
import { FormField, TextField } from '@slop2gether/react';

<FormField label="Project name (required)">
  <TextField
    id="project-name"
    name="projectName"
    required
    maxLength={20}
    characterCount={{ warnAt: 5 }}
  />
</FormField>;
```

The default type is `text`. Pass `defaultValue` for an initial value or `value` with `onChange`
for controlled editing. Pass optional `hint` and `error` messages to FormField.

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
The counter is inactive for `type="number"`, which has no native length limit.

Use `characterCount={{ warnAt: 5 }}` to warn with one to five characters left. Set `warnAt` to
a positive integer. The status announces the warning once on entry and the limit at zero.
For localization, pass a short `warning` string and a `format` function for the count and limit
messages in the same object.
