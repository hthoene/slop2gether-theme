# DateRangeField

Use two [DateField](date-field.md) inputs for an inclusive calendar range. Load the base and
`components/date-range-field.css`, which includes DateField, FormGroup, FormField, Stack and Button styles.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-form-group s2g-date-range-field">
    <legend>Reporting period</legend>
    <div class="s2g-date-range-inputs">
      <div class="s2g-form-field">
        <label for="from">Start date</label>
        <div class="s2g-date-control">
          <input
            class="s2g-text-field s2g-date-field"
            id="from"
            name="from"
            autocomplete="off"
            placeholder="YYYY-MM-DD"
            value="2027-06-11"
          />
        </div>
      </div>
      <div class="s2g-form-field">
        <label for="to">End date</label>
        <div class="s2g-date-control">
          <input
            class="s2g-text-field s2g-date-field"
            id="to"
            name="to"
            autocomplete="off"
            placeholder="YYYY-MM-DD"
            value="2027-06-18"
          />
        </div>
      </div>
    </div>
    <div class="s2g-form-field-error" id="period-error" aria-live="polite"></div>
  </fieldset>
</div>
<script type="module">
  import {
    connectDateField,
    isCalendarDate,
    validateDateField,
  } from '@slop2gether/theme/components/date-field.mjs';

  const start = document.querySelector('#from');
  const end = document.querySelector('#to');
  const error = document.querySelector('#period-error');
  const isWeekend = (date) => [0, 6].includes(new Date(date).getUTCDay());
  connectDateField(start, undefined, isWeekend);
  connectDateField(end, undefined, isWeekend);
  function checkOrder() {
    const reversed =
      isCalendarDate(start.value) && isCalendarDate(end.value) && start.value > end.value;
    error.textContent = reversed ? 'Choose an end date on or after the start date.' : '';
    validateDateField(end, error.textContent);
    end.setAttribute('aria-invalid', String(reversed));
    end.setAttribute('aria-describedby', error.id);
  }
  start.addEventListener('input', checkOrder);
  end.addEventListener('input', checkOrder);
  checkOrder();
</script>
```

- Tab through the inputs and their calendar buttons in order. See [DateField](date-field.md)
  for typing, picking, keyboard shortcuts and dismissal. Open either calendar heading
  to jump to a year and month while keeping both drafts. Use unique IDs for each range.
- The fields stack when they cannot fit side by side. Adjust `--s2g-date-range-min-width` per
  field and `--s2g-date-range-gap` on the group to tune wrapping and spacing.

## React

```tsx
import { useState } from 'react';
import { DateRangeField } from '@slop2gether/react';

function isWeekend(date: string) {
  return [0, 6].includes(new Date(date).getUTCDay());
}

export function ReportingPeriod() {
  const [range, setRange] = useState({ start: '2027-06-11', end: '2027-06-18' });

  return (
    <DateRangeField
      legend="Reporting period"
      hint="Start and end on weekdays. The period can include weekends."
      isDateDisabled={isWeekend}
      presets={[
        { label: 'Mon–Sun', start: '2027-06-14', end: '2027-06-20' },
        { label: 'Full month', start: '2027-06-01', end: '2027-06-30' },
      ]}
      startName="from"
      endName="to"
      value={range}
      onValueChange={setRange}
    />
  );
}
```

Store both strings on every change, including partial dates and empty strings. DateRangeField handles
the order check and blocks native form submission while reversed. Set `startLabel`, `endLabel`
and `orderError` to localize the text. Use `required` for both dates and indicate it in the legend.
Pass `min` and `max` to limit both calendars. Equal dates are valid.
The ref, `disabled` and group attributes target the fieldset. The `form` ID also reaches both inputs.

Pass the same `isDateDisabled(date)` rule as for DateField. Return `true` for a `YYYY-MM-DD`
date to block it in both calendars. A typed unavailable date stays editable and blocks form
submission. Only the start and end are checked. For example, Friday through Monday is valid
when weekends are unavailable, but a preset ending on Sunday is disabled.

Pass optional `presets` as a list of `DateRangePreset` objects with unique labels and inclusive
`YYYY-MM-DD` dates. Compute relative periods such as “Last 7 days” in the application's time zone.
Invalid, reversed or out-of-bounds periods are disabled. Each shortcut calls `onValueChange` once
with both dates and leaves both fields editable. The first matching shortcut is marked current,
including after manual edits. Omit `presets` or pass an empty list to show only the fields.
