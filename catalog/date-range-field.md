# DateRangeField

Use two [DateField](date-field.md) inputs for an inclusive calendar range. Load the base and
`components/date-range-field.css`, which includes DateField, FormGroup and FormField styles.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-form-group s2g-date-range-field">
    <legend>Reporting period</legend>
    <div class="s2g-date-range-inputs">
      <div class="s2g-form-field">
        <label for="from">Start date</label>
        <input class="s2g-text-field s2g-date-field" type="date" id="from" name="from" />
      </div>
      <div class="s2g-form-field">
        <label for="to">End date</label>
        <input class="s2g-text-field s2g-date-field" type="date" id="to" name="to" />
      </div>
    </div>
    <div class="s2g-form-field-error" id="period-error" aria-live="polite"></div>
  </fieldset>
</div>
```

- Tab through the dates in order. Each field uses the browser's keyboard controls and date format.
  The fields stack when they cannot fit side by side. Adjust `--s2g-date-range-min-width` per
  field and `--s2g-date-range-gap` on the group to tune wrapping and spacing.
- For plain HTML, compare the inputs' `valueAsNumber` on either change. If the end comes first,
  keep both dates and focus in place. Put “Choose an end date on or after the start date.” in the
  live region and pass it to the end input's `setCustomValidity`. Set `aria-invalid="true"` and
  `aria-describedby="period-error"` on that input. Use unique IDs for each range.
- If either field is empty or the dates are in order, including the same day, clear the message,
  call `setCustomValidity('')` and remove both ARIA attributes. Use `required` for mandatory dates.

## React

```tsx
import { useState } from 'react';
import { DateRangeField } from '@slop2gether/react';

export function ReportingPeriod() {
  const [range, setRange] = useState({ start: '', end: '' });

  return (
    <DateRangeField
      legend="Reporting period"
      startName="from"
      endName="to"
      value={range}
      onValueChange={setRange}
    />
  );
}
```

Store both `YYYY-MM-DD` strings, including empty strings, on every change. DateRangeField handles
the order check and blocks native form submission while reversed. Set `startLabel`, `endLabel`
and `orderError` to localize the text. Use `required` for both dates and indicate it in the legend.
The ref, `disabled` and group attributes target the fieldset. The `form` ID also reaches both inputs.
