# TimeField

Use a native time input for a time of day without a date or time zone. Include
[FormField](form-field.md) and its CSS for the visible label, hint and error.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="appointment">Appointment time (required)</label>
    <input
      class="s2g-text-field s2g-time-field"
      id="appointment"
      name="appointment"
      type="time"
      value="10:30"
      min="09:00"
      max="17:00"
      step="900"
      required
      aria-describedby="appointment-hint"
    />
    <div class="s2g-form-field-hint" id="appointment-hint">09:00 to 17:00 in 15-minute steps.</div>
  </div>
</div>
```

- **Values** — Use 24-hour strings such as `09:30` or `09:30:15` for second precision. The
  browser controls the displayed format and picker. An optional field can be empty.
- **Limits** — Set either or both inclusive bounds with `min` and `max`. The `step` is in seconds
  and defaults to 60. Steps start at `min`, otherwise the HTML `value` attribute or midnight.
  Use `step="any"` to remove the step constraint.
- **Editing** — Preserve native Tab, arrow key and digit entry. Keep the picker accessible and
  let the label and hint wrap above and below the control. Use `readonly` to submit a fixed time
  or `disabled` to skip the field during navigation and submission.
- **Validation** — Pickers can allow invalid times. On blur or submit, use native validity to
  explain how to fix an incomplete, out-of-range or off-step time. Keep the entered value,
  set `aria-invalid="true"` and append the error ID to `aria-describedby` until corrected.

## React

```tsx
import { FormField, TimeField } from '@slop2gether/react';

<FormField label="Appointment time (required)" hint="09:00 to 17:00 in 15-minute steps.">
  <TimeField name="appointment" defaultValue="10:30" min="09:00" max="17:00" step={900} required />
</FormField>;
```

Use `defaultValue` for an initial time or `value` with `onChange` for controlled editing.
Refs and native handlers target the input. Pass the validation message to FormField as `error`.
