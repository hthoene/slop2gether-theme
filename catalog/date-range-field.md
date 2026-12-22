# DateRangeField

Use two [DateField](date-field.md) inputs for an inclusive calendar range. Load the base and
`components/date-range-field.css`, which includes DateField, FormGroup, FormField, Stack and Button styles.

```html
<div data-s2g-theme="daylight" lang="en-US">
  <fieldset class="s2g-form-group s2g-date-range-field">
    <legend>Reporting period</legend>
    <div class="s2g-form-field-hint">A bar marks the team meeting.</div>
    <div class="s2g-date-range-inputs">
      <div class="s2g-form-field">
        <label for="from">Start date</label>
        <div class="s2g-date-control">
          <input
            class="s2g-text-field s2g-date-field"
            id="from"
            name="from"
            autocomplete="off"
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
  const calendar = {
    getEmptyFocusDate: () => start.value || end.value,
    getRange: () => ({ start: start.value, end: end.value }),
    dayCount: true,
    getRangePreview: (date) => {
      if (!start.value && !end.value) return;
      return { start: start.value || date, end: end.value || date };
    },
    weekStartsOn: 1,
    showWeekNumbers: true,
    closeLabel: 'Close calendar',
    todayLabel: 'Today',
    showEventList: true,
    dayMarker: (date) => (date === '2027-06-11' ? 'Team meeting' : undefined),
  };
  connectDateField(start, 'Open start date calendar', isWeekend, calendar);
  connectDateField(end, 'Open end date calendar', isWeekend, calendar);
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
- When one field is empty, its calendar focuses the other field’s valid, available date
  without selecting it. Otherwise the empty calendar opens on today within the limits.
  In HTML use `getEmptyFocusDate` as above. React handles both directions automatically.
- Hover over a day or move focus with the arrow keys in the empty field’s calendar to
  preview a valid range in either direction. Dashed edges mark the preview. Neither
  input nor the grid selection changes until you choose a day. In HTML, return
  `undefined` from `getRangePreview(date)` when custom range rules fail. The calendar
  checks date order and endpoint availability.
- Both calendars highlight a valid range across months. The summary above the month shows
  the date being edited in bold. Focus starts on that date and picking changes only that field.
  Incomplete or invalid ranges leave only the current field’s valid date selected.
  In HTML pass the same `getRange` callback to both fields and return `undefined` when
  custom range rules fail. React applies the range rules automatically.
- Both inputs show and read dates in the notation of the language and report `YYYY-MM-DD`. Set
  `format` or `dateFormat` on `LanguageProvider` for your own. See [Date format](date-field.md#date-format).
- Set `lang` on DateRangeField for both inputs and calendars. Use `startPickerLabel` and
  `endPickerLabel` to distinguish the opening buttons and dialogs, and `closeLabel` for both
  close buttons. Changing language keeps both drafts. In HTML set `lang` on each input and
  pass distinct opening labels to `connectDateField`.
- Pass [DateField](date-field.md) `validationMessages` to translate format, minimum, maximum
  and unavailable date errors on both inputs. In HTML pass the same messages in both connections.
  An end date error takes precedence over a range error for form validation. Keep using
  `orderError`, `minDaysError`, `maxDaysError` and `disabledDateError` for the range itself.
- Both calendars use the same `weekStartsOn` and `showWeekNumbers` props in React.
  In HTML pass the same options to both connections. The default follows the locale and
  hides week numbers. Enable `showWeekNumbers` with `weekStartsOn={1}` for ISO weeks.
- Set `todayLabel` to add a button in both calendars that focuses today without changing
  either draft. The button is disabled when today falls outside `min` and `max`.
- Pass `dayMarker(date)` to describe events in both calendars. A nonblank description
  marks the day with a bar and supplies its accessible description. Explain the bar near
  the fields. Markers leave endpoint and interior date checks unchanged.
- Set `showEventList` to show the marked dates and descriptions for the month in view in
  either picker. Browse months or scroll through events without changing either date.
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
  const [range, setRange] = useState({ start: '2027-06-11', end: '2027-06-17' });

  return (
    <DateRangeField
      legend="Reporting period"
      hint="Choose 3 to 7 days, starting and ending on weekdays. A bar marks the team meeting."
      dayCount
      weekStartsOn={1}
      showWeekNumbers
      startPickerLabel="Open start date calendar"
      endPickerLabel="Open end date calendar"
      closeLabel="Close calendar"
      todayLabel="Today"
      showEventList
      dayMarker={(date) => (date === '2027-06-11' ? 'Team meeting' : undefined)}
      previewDayLimits
      minDays={3}
      maxDays={7}
      isDateDisabled={isWeekend}
      disabledReason={() => 'Start and end on weekdays only'}
      clearLabel="Clear dates"
      presets={[
        { label: 'Fri–Thu', start: '2027-06-11', end: '2027-06-17' },
        {
          label: 'Mon–Tue',
          start: '2027-06-14',
          end: '2027-06-15',
          disabledReason: 'Minimum 3 days',
        },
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
Pass `min` and `max` to limit both calendars. Equal dates count as one day.
The ref, `disabled` and group attributes target the fieldset. The `form` ID also reaches both inputs.

Set `readOnly` to prevent typing, calendar selection, presets and clearing. Use
`aria-disabled={true}` or `aria-disabled="true"` to apply the same restrictions and announce
the group and both inputs as disabled. Either mode closes an open calendar and preserves
drafts and the day count. Both dates stay focusable and submit under `startName` and `endName`.

Set `dayCount` to show the inclusive count below the calendar grid for valid previews and
below the inputs for complete, valid ranges. The preview line keeps its space when the count
clears. Pass `dayCount={(days, preview) => ...}` to localize the label and distinguish a preview
from a confirmed range. Both use the same count as the length limits. In HTML, set `dayCount`
alongside `getRangePreview` for the calendar count.

Set `minDays`, `maxDays` or both to positive integers to limit the number of calendar days.
Both dates count, so Monday through Wednesday meets `minDays={3}` and `maxDays={1}` allows
only the same date. Weekends count even when unavailable as endpoints. Daylight saving changes
do not affect the count. Presets outside the limits are disabled. A typed or picked range
that is too short or too long stays editable and blocks submission. The end field explains
the limit. Set `minDaysError` and `maxDaysError` to translate the messages.

Enable `previewDayLimits` to show the same messages on hover or keyboard focus in the
empty start or end calendar. The hint appears for ordered, available endpoints even
without `dayCount`. It replaces the range highlight and count until the proposed length
is valid. Both inputs and their validation stay unchanged until you choose a day.

Pass the same `isDateDisabled(date)` rule as for DateField. Return `true` for a `YYYY-MM-DD`
date to block it in both calendars. A typed unavailable date stays editable and blocks form
submission. By default, only the start and end are checked. For example, Friday through Monday
is valid when weekends are unavailable, but a preset ending on Sunday is disabled.

Use `disabledReason(date)` to explain dates blocked by `isDateDisabled` in both calendars.
Hover, focus or tap a blocked day to read the reason without changing either date. React
shows the same reason below each affected input when typed. Missing or blank reasons use
the usual unavailable date message. In HTML, pass the same callback in the calendar options
for each [DateField](date-field.md).

Set `checkInteriorDates` to apply `isDateDisabled` to the days in between as well. This
disables the Friday–Monday preset in the weekend example. A range typed or picked across
an unavailable day stays editable and blocks submission. The check stops at the first
unavailable day. Use a fast predicate and consider `maxDays` for long periods.

Pass a fixed string to `disabledDateError` or use `disabledDateError={(date, reason, shown) => ...}`
to explain the first unavailable day between valid endpoints. The callback receives the
`YYYY-MM-DD` date, the trimmed `disabledReason(date)`, or `undefined` for a missing or
blank reason, and the date as shown in the fields. A blank callback result uses the default range error.
The end field references the message for assistive technology.

With `checkInteriorDates`, pass `rangeConflict(date, reason, shown)` to explain a blocked range
on hover or keyboard focus in the empty field’s calendar. Both directions use the first
unavailable day from the start, after checking order, length and endpoints. You can reuse
the same formatter as `disabledDateError`. A blank result hides the hint. The hint works
with or without `dayCount` and leaves both inputs and validation unchanged.

Pass optional `presets` as a list of `DateRangePreset` objects with unique labels and inclusive
`YYYY-MM-DD` dates. Compute relative periods such as “Last 7 days” in the application's time zone.
Invalid, reversed or out-of-bounds periods are disabled. Each shortcut calls `onValueChange` once
with both dates and leaves both fields editable. The first matching shortcut is marked current,
including after manual edits. Omit `presets` or pass an empty list to hide the shortcuts.

Set a preset's `disabledReason` to a short localized explanation. It appears below the button
as its accessible description only when range rules block that preset. Read-only mode alone
does not show it. The text never affects availability.

Set `clearLabel` to show a button that clears both dates, even without presets or with
partial input. It calls `onValueChange({ start: '', end: '' })` once. The action is unavailable
when both fields are empty, read-only or disabled. Required fields still block submission.
