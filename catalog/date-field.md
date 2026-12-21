# DateField

Use a native date input for a calendar day without a time or time zone. Load the base,
`components/date-field.css` (includes TextField) and [FormField](form-field.md) styles.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="visit">Visit date</label>
    <input
      class="s2g-text-field s2g-date-field"
      id="visit"
      name="visit"
      type="date"
      min="2027-06-01"
      max="2027-06-30"
      aria-describedby="visit-hint"
    />
    <div class="s2g-form-field-hint" id="visit-hint">June 1–30, 2027</div>
  </div>
</div>
```

- Use `YYYY-MM-DD` strings for values and limits. The browser controls the displayed format,
  calendar and keyboard shortcuts. Tab to the field and use the device's date controls.
- Either limit can be omitted. Both endpoints are included. Keep `min` at or before `max`
  and describe the available dates in the hint.
- Leave the value empty for an optional date or add `required`. A typed date outside the
  range fails native validation. Explain the correction with a linked error and `aria-invalid`.
  Use `readonly` to submit a fixed date or `disabled` to exclude it from submission.

## React

```tsx
import { DateField, FormField } from '@slop2gether/react';

export function VisitDate() {
  return (
    <FormField label="Visit date" hint="June 1–30, 2027">
      <DateField name="visit" min="2027-06-01" max="2027-06-30" defaultValue="2027-06-12" />
    </FormField>
  );
}
```

For controlled editing, pass `value` and store `event.currentTarget.value` in `onChange`,
including the empty string when cleared. The ref and native attributes target the input.
