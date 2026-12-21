# OneTimeCodeField

Use one labeled text input for a fixed-length verification code. Keep the code as a string so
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
TextField. Adjust `--s2g-one-time-code-spacing` locally to change the gap between characters.

- Keep `maxlength`, the character count in `pattern` and the hint in sync. The pattern validates
  a nonempty value on submission. Add `required` to reject an empty value too.
- For letters and digits, use `inputmode="text"`, `pattern="[A-Za-z0-9]{6}"`, `autocapitalize="none"`
  and `autocorrect="off"`. The numeric example requests a digit keyboard.
- Supported browsers may suggest a code through `autocomplete`. Keep one focus stop,
  native selection, paste and correction. Let the user submit explicitly. Keep the draft and
  describe any error with FormField.
- Plain HTML validates the format without filtering input. If accepting grouped codes, remove
  separators on paste before the browser applies the length limit.

## React

```tsx
import { FormField, OneTimeCodeField } from '@slop2gether/react';

<FormField label="Verification code" hint="Enter all 6 digits.">
  <OneTimeCodeField name="code" length={6} characterCount required />
</FormField>;
```

Pass a positive integer as `length` (default 6). Use `defaultValue` for an initial string or
control the field with `value` and `onChange`. The ref points to the input.

Enable `characterCount` to show and announce how many digits or characters are left.
To translate the message, pass a function that receives the remaining count and returns a string.
Zero means the code is complete. Confirm a match only after checking the code.

By default, `format="numeric"` keeps digits 0–9. Use `format="alphanumeric"` to also accept
A–Z and a–z without changing case. Both formats convert Arabic-Indic, Persian and full-width
digits to 0–9 before filtering typed or pasted text. Pasting a complete
code replaces an existing draft, even with spaces or hyphens in the pasted code. Partial
pastes edit the current selection up to the length limit.

Set `aria-disabled={true}` or `aria-disabled="true"` to block typing, deletion and pasting.
The field stays focusable, keeps its remaining count and submits the current code with the form.
Use `readOnly` to allow copying or `disabled` to exclude the field from submission.
