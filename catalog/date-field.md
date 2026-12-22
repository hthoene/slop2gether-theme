# DateField

Type a calendar day or open the themed [Calendar](calendar.md). Load the base,
`components/date-field.css` (includes TextField, Calendar, Popover, Button and Stack) and
[FormField](form-field.md) styles.

```html
<div data-s2g-theme="daylight" lang="en-US">
  <div class="s2g-form-field">
    <label for="visit">Visit date</label>
    <div class="s2g-date-control">
      <input
        class="s2g-text-field s2g-date-field"
        id="visit"
        name="visit"
        autocomplete="off"
        value="2027-06-12"
        min="2027-06-01"
        max="2027-06-30"
        aria-describedby="visit-hint"
      />
    </div>
    <div class="s2g-form-field-hint" id="visit-hint">
      June 1–30, 2027 except June 16. A bar marks the opening day.
    </div>
  </div>
</div>
<script type="module">
  import { connectDateField } from '@slop2gether/theme/components/date-field.mjs';

  const isClosed = (date) => date === '2027-06-16';
  const disconnect = connectDateField(
    document.querySelector('#visit'),
    'Open visit calendar',
    isClosed,
    {
      weekStartsOn: 1,
      showWeekNumbers: true,
      closeLabel: 'Close visit calendar',
      todayLabel: 'Today',
      showEventList: true,
      dayMarker: (date) => (date === '2027-06-11' ? 'Opening day' : undefined),
    },
  );
</script>
```

## Keyboard and calendar

- Type a date or activate the calendar button by click, tap, Enter or Space.
  Alt+Down opens it from the input. Focus starts on the selected day or today, clamped
  to the limits. Activate the heading to pick a year and month without changing the input.
  Escape closes this chooser first. In the day grid, use arrows for days and weeks,
  Page Up/Down for months, Shift with Page Up/Down for years and Home/End for week edges.
  Click, tap, Enter or Space selects.
  Use Close calendar, Escape, Tab out or tap outside to keep even a partial draft.

## Date format

- The field shows and reads the usual notation of the language: `24.12.2027` for `de`,
  `12/24/2027` for `en-US`. The language comes from the closest `lang` in HTML, and from `lang`
  or the nearest `LanguageProvider` in React. Order, separators and the letters in the placeholder
  come from the browser's language data. `en` alone means the US notation, so set `en-GB` where
  people write the day first. Without a language, the field uses `YYYY-MM-DD`.
- `input.value`, change handlers, `min`, `max`, callbacks and submitted data always use
  `YYYY-MM-DD`, as with a native date input. Set `value` in the same form. While an entry is
  incomplete or wrong, `value` holds the typed text, which never looks like a valid date.
- Short forms such as `3.5.2027`, eight digits such as `03052027` and pasted `YYYY-MM-DD` dates
  work in every language. They take the full form when focus leaves. The year needs four
  digits. Other separators, two-digit years and digits that could be read in two ways stay as
  typed with an error that names the format.
- To choose the notation yourself, set `format="DD/MM/YYYY"` or `dateFormat` on `LanguageProvider`
  in React, or `data-s2g-date-format="DD/MM/YYYY"` on the input or any element around it in HTML.
  Use `YYYY`, `MM` or `M`, and `DD` or `D` once each. Leave out `placeholder` so that it matches.

## Rules and hints

- To focus a specific day when the input is empty, pass `getEmptyFocusDate` as a React prop
  or in the fourth argument to `connectDateField`. Return an available `YYYY-MM-DD` date
  on opening. Missing, invalid or unavailable dates keep the default focus. Moving focus
  leaves the input empty and the day unselected.
- To highlight a range, pass `getRange` as a React prop or in the fourth argument to
  `connectDateField`. On opening, return the current `{ start, end }` date strings or
  `undefined` if custom range rules fail. Both dates must be valid, ordered and available,
  with the input value at either end. Selection still edits just this field.
  For an empty input, use `getRangePreview(date)` to return a valid range with the hovered
  or focused date at either end. Return `undefined` to omit the preview.
  To explain a length limit, return `{ start, end, limit: 'tooShort' }` or use `'tooLong'`.
  Provide the matching text in `rangeLimitMessages` under `tooShort` or `tooLong`. Only
  ordered, available endpoints show the hint, which replaces the highlight and count.
  To explain a blocked range, return `{ disabledDate }` for the first unavailable date
  between valid endpoints and pass `rangeConflict(date, reason, shown)` to format the hint.
  The reason is the trimmed `disabledReason(date)` or `undefined` when absent or blank.
  Enable `dayCount` to count both endpoints below the grid during a valid preview.
  For a localized label, pass a function receiving the day count and a preview flag.
  [DateRangeField](date-range-field.md) handles both range callbacks for paired React inputs.
- By default the calendar follows the locale’s first weekday and hides week numbers.
  Pass `weekStartsOn` (0 for Sunday through 6 for Saturday) and `showWeekNumbers` as React
  props or in the fourth argument to `connectDateField`. Home and End follow the chosen
  week boundaries. ISO week numbers appear only for a Monday start. The W column shows
  the ISO week year when it differs from the displayed year, such as week 53 of 2026
  on January 1, 2027.
- Set `todayLabel` in the same options or as a React prop to add a localized button below
  the grid. It closes the month and year chooser and focuses the local current day without
  selecting it or changing the draft. The button is disabled outside `min` and `max`.
  Within those bounds, unavailable days can still receive focus.
- Pass `dayMarker(date)` in the same options or as a React prop. Return a short localized
  event description for a `YYYY-MM-DD` date or `undefined` for no event. As in
  [Calendar](calendar.md#mark-days-with-events), nonblank descriptions add a bar above
  the day and an `aria-description` alongside its full date. Explain the bar in a visible
  legend. Markers leave selection and availability unchanged.
- Set `showEventList` to list the displayed month's marked days below the grid, including
  unavailable dates. The list updates as you browse and disappears for months without events.
  Tab to the list and scroll with the arrow keys, or swipe to read it without selecting a day.
- Use real Gregorian dates from `0001-01-01` to `9999-12-31`. Optional `min` and `max`
  include both endpoints. Keep `min` at or before `max`. Use `step` for intervals in days.
  Invalid or incomplete dates block submission. Leave optional dates empty or set `required`.
  Use `readonly` to submit a fixed date or `disabled` to exclude it.
- Pass `validationMessages` as a React prop or in the fourth argument to `connectDateField`.
  The optional `DateValidationMessages` entries return complete messages: `invalidFormat(format, example)`,
  `min(min, shown)`, `max(max, shown)` and `step(step, base, shown)`. `unavailable` is a string,
  and `invalidFormat` can be one. The first date is `YYYY-MM-DD`, `shown` is the same date as it
  appears in the field. Missing or blank messages keep the texts for the language.
- For an inline `FormField` error in React, call `useDateLimits(rules).error(value)` with the same
  rules as the field, including `lang` and `format` when set. In HTML, read `input.validationMessage`.
  `getDateLimits(limits, isDateDisabled, validationMessages, disabledReason)` checks dates outside
  a page. Give it `locale` or `format` in `limits` for messages in that notation.
- Pass `isDateDisabled` as the third argument to `connectDateField` or as a React prop.
  Return `true` for unavailable `YYYY-MM-DD` dates. The rule runs after format, range and
  step checks. Crossed-out days are marked `aria-disabled` and remain reachable with arrow
  keys. They cannot be selected. Typing one preserves the draft and blocks submission.
  Explain the rule in the field hint.
- To explain a crossed-out day, pass `disabledReason(date)` as a React prop or in the fourth
  argument to `connectDateField`. Return a short localized reason or `undefined` for dates
  blocked by `isDateDisabled`. Hover, focus or tap the day to read the reason without changing
  the draft or closing the picker. Screen readers get both the event and the reason.
  Typing a blocked day uses the same reason as the validation message. Missing or blank
  reasons fall back to `validationMessages.unavailable`, then the English default.
- In HTML connect once after mounting in a browser with the Popover API. The helper adds
  the button and calendar and validates the text input on edits and form reset. After
  programmatic changes call `validateDateField(input)` from the same module. Call `disconnect()`
  on removal or before reconnecting with translated labels.
- Set `lang` on the input for the date format, calendar locale and control language. Supply the accessible
  name of the opening button and dialog as the second argument to `connectDateField`
  (`pickerLabel` in React). Set `closeLabel` in the fourth argument or as a React prop for the
  close button. The defaults are “Open calendar for” followed by the field label and “Close calendar”.

## React

```tsx
import { DateField, FormField } from '@slop2gether/react';

export function VisitDate() {
  return (
    <FormField label="Visit date" hint="Weekdays in June 2027. A bar marks the opening day.">
      <DateField
        name="visit"
        weekStartsOn={1}
        showWeekNumbers
        pickerLabel="Open visit calendar"
        closeLabel="Close visit calendar"
        todayLabel="Today"
        showEventList
        dayMarker={(date) => (date === '2027-06-11' ? 'Opening day' : undefined)}
        min="2027-06-01"
        max="2027-06-30"
        defaultValue="2027-06-11"
        clearLabel="Clear date"
        presets={[
          { label: 'Opening day', date: '2027-06-11' },
          { label: 'Open house', date: '2027-06-12', disabledReason: 'Closed on weekends' },
          { label: 'Closing day', date: '2027-06-30' },
        ]}
        isDateDisabled={(date) => [0, 6].includes(new Date(date).getUTCDay())}
      />
    </FormField>
  );
}
```

For controlled editing, pass `value` and store `event.currentTarget.value` in `onChange`,
including partial drafts and the empty string. Complete dates arrive as `YYYY-MM-DD` in every language. Only submit valid dates. The ref and native
attributes target the text input. Use `validationError` for an additional submission error.
Changing `lang`, `pickerLabel`, `closeLabel` or `validationMessages` keeps the draft intact.
Callbacks and message objects can be created inline. An open calendar stays open and uses the
latest ones from the next month change or opening.

Server-rendered HTML contains the `YYYY-MM-DD` value, so a form sent before the script loads is still
correct. The visible text changes to the format of the language once React takes over.

Set `aria-disabled={true}` or `aria-disabled="true"` to keep the input focusable and include
its value in form submissions. The input becomes read-only, the calendar closes and the
preset and clear buttons are disabled.

Pass optional `presets` as a list of `DatePreset` objects with unique labels and `YYYY-MM-DD`
dates. Each button uses the same date rules as the calendar, including `min`, `max`, `step`
and `isDateDisabled`. Invalid or unavailable dates are disabled, as are all buttons for a
`readOnly` or `disabled` field. Choosing a different date triggers the usual input change.
The first available match is marked current after typing, picking or resetting the field.
Omit `presets` or pass an empty list to hide the date shortcuts.

Set a preset's `disabledReason` to a short localized explanation. It appears below the button
as its accessible description only when the field's rules block that preset. Read-only or
disabled mode alone does not show it. The text never affects availability.

Set `clearLabel` to offer a button that clears a complete or partial date with or without
presets. Clearing sends an empty string through the usual input events. The button keeps
focus when the field becomes empty and is unavailable while empty, read-only or disabled.
