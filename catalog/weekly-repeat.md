# WeeklyRepeat

Choose the days of a weekly schedule and the last date to consider. Keep the start date,
time and repeat switch in the parent form so one-off bookings stay quick.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/weekly-repeat.css`.
The stylesheet includes [Button](button.md), [FormGroup](form-group.md) and
[DateField](date-field.md). Use one toggle per weekday with its full accessible name.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-form-group s2g-weekly-repeat">
    <legend>Repeat on</legend>
    <div class="s2g-weekly-days">
      <button class="s2g-button" type="button" aria-label="Monday" aria-pressed="false">Mon</button>
      <button
        class="s2g-button"
        type="button"
        aria-label="Tuesday"
        aria-pressed="true"
        data-variant="primary"
      >
        Tue
      </button>
      <button class="s2g-button" type="button" aria-label="Wednesday" aria-pressed="false">
        Wed
      </button>
      <button class="s2g-button" type="button" aria-label="Thursday" aria-pressed="false">
        Thu
      </button>
      <button class="s2g-button" type="button" aria-label="Friday" aria-pressed="false">Fri</button>
      <button class="s2g-button" type="button" aria-label="Saturday" aria-pressed="false">
        Sat
      </button>
      <button class="s2g-button" type="button" aria-label="Sunday" aria-pressed="false">Sun</button>
    </div>
    <div class="s2g-form-field">
      <label for="until">Repeat through</label>
      <div class="s2g-date-control">
        <input
          class="s2g-text-field s2g-date-field"
          id="until"
          lang="en-GB"
          min="2027-07-13"
          value="2027-07-27"
          placeholder="YYYY-MM-DD"
          autocomplete="off"
          required
        />
      </div>
    </div>
  </fieldset>
</div>
<script type="module">
  import { connectDateField } from '@slop2gether/theme/components/date-field.mjs';

  const field = document.querySelector('#until');
  const disconnect = connectDateField(field, 'Choose end date');
  for (const button of field.closest('fieldset').querySelectorAll('button[aria-pressed]')) {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(selected));
      button.dataset.variant = selected ? 'primary' : 'secondary';
    });
  }
</script>
```

Read pressed days and the date together on submit. Call `disconnect()` before removing the field.

## React

```tsx
import { useState } from 'react';
import { WeeklyRepeat, type WeeklyRepeatValue } from '@slop2gether/react/weekly-repeat';

function HarbourReports() {
  const [value, setValue] = useState<WeeklyRepeatValue>({
    weekdays: [2, 4],
    until: '2027-07-29',
  });
  return (
    <WeeklyRepeat
      legend="Repeat on"
      value={value}
      onValueChange={setValue}
      min="2027-07-13"
      max="2027-12-31"
    />
  );
}
```

- Store unique `weekdays` from Sunday (0) through Saturday (6). Display order starts on
  Monday. Set `weekStartsOn` and `lang` (from `LanguageProvider`, else `en-GB`) for the buttons and calendar.
  Localize `untilLabel`, `pickerLabel`, `emptyDaysError`, `emptyDateError` and `validationMessages`.
- Tab visits each day and the end date. Space, Enter, click or tap toggles a day.
  Use `--s2g-weekly-day-width` for the minimum button width. Days wrap together with their labels.
  The ref and native attributes target the fieldset.
- Keep the raw `until` string while typing. Apply inclusive `min` and `max` dates in YYYY-MM-DD
  format. Show an `error` if no chosen weekday falls in the interval. Block submission until
  at least one valid date remains and every session is available.
- Preview actual dates and conflicts before saving. See [Jetty Radio](../examples/gallery/studio-booking.tsx)
  for a series that becomes independently editable calendar entries.
