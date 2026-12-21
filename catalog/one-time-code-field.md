# OneTimeCodeField

Use one labeled text input for a fixed number of digits. Keep the code as a string so
leading zeros survive entry and submission. Use [NumberField](number-field.md) for quantities.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="verification">Verification code</label>
    <input
      class="s2g-text-field s2g-one-time-code-field"
      id="verification"
      name="code"
      type="text"
      dir="ltr"
      inputmode="numeric"
      autocomplete="one-time-code"
      pattern="[0-9]{6}"
      maxlength="6"
      required
      aria-describedby="verification-hint"
    />
    <div class="s2g-form-field-hint" id="verification-hint">Enter all 6 digits.</div>
  </div>
</div>
```

Include [FormField](form-field.md) styles for the label and hint. The code stylesheet imports
TextField. Adjust `--s2g-one-time-code-spacing` locally to change the gap between digits.

- Keep `maxlength`, the digit count in `pattern` and the hint in sync. The pattern validates
  a nonempty value on submission. Add `required` to reject an empty value too.
- `inputmode` requests a numeric keyboard. Supported browsers may suggest a code through
  `autocomplete`. Keep one focus stop, native selection, paste and correction. Let the user
  submit explicitly. Keep the draft and describe any error with FormField.
- Plain HTML validates the format without filtering input. If accepting grouped codes, remove
  separators on paste before the browser applies the length limit.

## React

```tsx
import { FormField, OneTimeCodeField } from '@slop2gether/react';

<FormField label="Verification code" hint="Enter all 6 digits.">
  <OneTimeCodeField name="code" length={6} required />
</FormField>;
```

Pass a positive integer as `length` (default 6). Use `defaultValue` for an initial string or
control the field with `value` and `onChange`. The ref points to the input. Editing keeps
digits 0–9. Pasting a complete code replaces an existing draft, even with spaces or hyphens
in the pasted code. Partial pastes edit the current selection up to the length limit.
Use `readOnly` to allow copying or `disabled` to exclude the field from submission.
