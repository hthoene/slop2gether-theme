# Calendar

Choose a single day or a date range across months. Use [DateField](date-field.md) for a compact
input with a calendar popup. Load the base and `components/calendar.css`. Use Gregorian `YYYY-MM-DD` strings
for dates and inclusive bounds (`0001-01-01` through `9999-12-31`, `min` ≤ `max`).

## React

```tsx
import { useState } from 'react';
import { Calendar } from '@slop2gether/react/calendar';

export function Visit() {
  const [date, setDate] = useState('2028-02-14');
  return (
    <>
      <Calendar
        label="Visit date"
        locale="en-GB"
        weekStartsOn={1}
        showWeekNumbers
        todayLabel="Today"
        clearLabel="Clear selection"
        min="2020-02-01"
        max="2032-03-31"
        showEventList
        dayMarker={(day) => (day === '2028-02-14' ? 'Team meeting' : undefined)}
        isDateDisabled={(day) => day === '2028-02-18'}
        disabledReason={() => 'Closed for maintenance'}
        value={date}
        onValueChange={setDate}
      />
      <input type="hidden" name="visit" value={date} />
    </>
  );
}
```

- Start empty with `value=""` or use `defaultValue` for uncontrolled selection. Browsing
  leaves the selection unchanged. Keep it valid if the application changes availability.
  The ref and native attributes target the group. The optional hidden input submits the date.
- Set `readOnly` to keep a single date or range fixed, including a pending start. Users can
  still browse months, focus days and inspect event markers. Activating a day leaves the
  selection unchanged and never calls `onValueChange`. The grid exposes `aria-readonly="true"`.
- Set `aria-disabled={true}` or `aria-disabled="true"` to prevent selection and clearing
  without calling `onValueChange`. Days and the clear button stay focusable. Users can
  still browse months and events, then finish a pending range when selection is enabled
  again. With `readOnly`, the clear button stays out of the tab order.
- Pass a localized group `label` and BCP 47 `locale`. Dates, weekday names and month buttons
  use that locale or the runtime default. The week starts on the locale's first day when
  available, otherwise Monday. Override with `weekStartsOn` (0 Sunday through 6 Saturday).
  Inherit direction from the document or set `dir="rtl"` for right-to-left layouts.
- Today has a dot, the selection a solid fill, keyboard focus an outline and unavailable
  dates a strike. Pass `today` to match a specific time zone or server render. The default
  is the local calendar day at render time.
- Set `todayLabel` to a localized label such as "Today" to add a button below the grid.
  It closes the month and year chooser and focuses today without selecting a day, changing
  a pending or complete range, or calling `onValueChange`. The button is disabled outside
  `min` and `max`. Within those bounds, an unavailable day can receive focus as usual.
- Set `clearLabel` to a localized label to clear a date or a partial or complete range.
  The action keeps the visible month and calls `onValueChange` with `''` or
  `{ start: '', end: '' }`. Clearing also removes the preview and day count. The action
  is unavailable for an empty, read-only or disabled selection.
- Activate the month and year heading to jump. The side arrows page through nine years
  at a time. Choose a year, then a month. Tab moves between groups and arrow keys move
  within each group. Enter or Space activates the focused choice. Escape or the heading
  returns to the original view. Choosing a month focuses the same day, clamped to the
  month and date limits. Browsing leaves the selection unchanged.
- Tab through the month buttons and one day. Left and Right follow visual direction.
  Up and Down move a week. Home and End reach week boundaries. Page Up and Page Down
  move a month (Shift for a year), clamping to the last day of shorter months.
  Arrow navigation stays within the bounds. Unavailable days inside them can receive
  focus. Click, tap, Enter or Space selects an available day.

### Explain unavailable dates

Pass `disabledReason(date)` to return a short, localized explanation for an in-bounds date
blocked by `isDateDisabled`. Return `undefined` or blank text to omit a reason. The reason
does not affect availability. Hover, focus or tap a blocked day to see its reason below the
grid without changing the selection. Screen readers can announce both the event and the reason.

### Mark days with events

Use `dayMarker(date)` in either selection mode. Return a short localized description for each
marked date and `undefined` for other dates. Blank descriptions are ignored. A bar above the
day number marks the event, even on a selected day or today.
Screen readers can announce the description alongside the full date. Marking a day does not
change its availability or selection.

Set `showEventList` to list the visible month's marked dates and descriptions below the
calendar controls. The list doubles as a legend. It adds no tab stops and remains readable
without selecting a date, including in read-only mode. Months without events omit the list.
If you omit the list, explain the bar in a visible legend.

### Show ISO week numbers

Set `showWeekNumbers` for single dates or ranges. The column appears only when the week starts
on Monday. Set `weekStartsOn={1}` to guarantee this across locales. The W column shows the ISO
week number and, when different from the displayed year, its week-year underneath. For example,
January 1, 2027 belongs to week 53 of 2026. Row headers announce both values and add no tab stops.

### Select a range

Set `mode="range"` and supply the same `{ start, end }` shape as [DateRangeField](date-range-field.md).
Use empty strings for missing dates. Keep the two dates visible in an output so users can
check the selection even when one endpoint is in another month.

```tsx
import { useState } from 'react';
import { Calendar } from '@slop2gether/react/calendar';

export function Stay() {
  const [dates, setDates] = useState({ start: '2028-02-25', end: '2028-03-04' });
  return (
    <>
      <Calendar
        mode="range"
        label="Stay"
        dayCount
        minDays={3}
        maxDays={14}
        previewDayLimits
        clearLabel="Clear dates"
        value={dates}
        onValueChange={setDates}
      />
      <output>
        {dates.start ? `${dates.start} – ${dates.end || 'Choose end date'}` : 'No dates selected'}
      </output>
    </>
  );
}
```

- The first activation sets `start` and clears `end`. Browse freely, then select another
  day to finish. Earlier dates swap the endpoints. Select the same day twice for a one-day
  range when permitted. The next activation starts over. Use `defaultValue` for uncontrolled ranges.
- Set `minDays`, `maxDays` or both to positive integers. Count both dates in either direction,
  including across months. For example, February 28 through March 1, 2028 meets `minDays={3}`.
  If a range is too short or too long, it has no preview and the second date becomes the
  new start. Changing limits leaves existing values intact.
- Enable `previewDayLimits` to explain a rejected length on hover or focus, even without
  `dayCount`. Localize `minDaysError` and `maxDaysError` with the applicable number of days.
  The message appears below the grid and in the end date's accessible description.
- With a start pending, hover over a day or move keyboard focus to preview the range.
  Dashed edges distinguish the preview from the selection. Only activation changes the
  value or calls `onValueChange`. Read-only and disabled calendars omit the preview.
- Enable `dayCount` to reserve a status line below the grid. It shows the inclusive count
  for a valid preview (for example, “Preview · 3 calendar days”) or a completed selection
  (“3 calendar days”). A start alone leaves the line empty. To localize the entire message,
  pass `dayCount={(days, preview) => ...}` and clearly label the preview.
- A disabled day cannot be selected. If a range would cross one, no preview appears and
  activating the second day starts a new range. Keep `isDateDisabled` inexpensive as it
  checks intervening days during preview and selection.
- Pass `rangeConflict(date, reason)` to explain why an available end date has no preview.
  Format the ISO date and include the trimmed `disabledReason` if available. For example,
  use `(date, reason) => date + ' · ' + (reason ?? 'Unavailable')`. The first blocked day
  counts from the pending start toward the target, even backward or across months. Day
  limits take precedence. The message shares the count's status line and also works
  without `dayCount`.

## HTML and JavaScript

Use this structure for the group and repeat the header cells and day cells for all seven
columns and six weeks. Leave cells outside the month empty to keep the grid height stable.

```html
<div class="s2g-calendar" role="group" aria-label="Visit date" lang="en-GB">
  <div>
    <button type="button" aria-label="January 2028">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="m6 3 5 5-5 5" />
      </svg>
    </button>
    <button type="button" aria-expanded="false">
      <strong aria-live="polite" aria-atomic="true">February 2028</strong>
    </button>
    <button type="button" aria-label="March 2028">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="m6 3 5 5-5 5" />
      </svg>
    </button>
  </div>
  <table role="grid" aria-label="February 2028">
    <thead>
      <tr>
        <th scope="col" aria-label="Monday">M</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td aria-selected="true">
          <button
            type="button"
            tabindex="0"
            aria-label="Monday, 14 February 2028"
            aria-description="Team meeting"
          >
            14
          </button>
        </td>
      </tr>
    </tbody>
  </table>
  <button type="button">Today</button>
</div>
```

```js
import { calendarMonth, localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import { connectCalendarNavigation } from '@slop2gether/theme/components/calendar-navigation.mjs';

const today = localCalendarDate();
const month = calendarMonth('2028-02-14', { today, locale: 'en-GB', min: '2020-02-01' });
```

Render `month.label`, `month.weekdays` and `month.weeks` using each item's `text` and accessible
`label`. A null day represents an empty cell. Compare each `date` with `today` for
`aria-current="date"`, the selection for `aria-selected` and `month.active` for `tabindex="0"`
(-1 elsewhere). Mark unavailable buttons `aria-disabled="true"` and guard activation.
Also set `disabled` on days with `outside: true` to enforce the bounds.
For marked days, set `aria-description` on the day button to the event description.
Append any reason to that description. For a reason alone, use `aria-description` with
`data-event="false"` to omit the event bar. Otherwise omit empty descriptions.
Keep the date in `aria-label`. For stable height, stack the month's reasons as spans in a
`p` with `aria-hidden="true"` below the grid. Set `data-active="false"` on each span except
the one for the hovered, focused or tapped day.
For a visible event list, append a `dl` labeled with `month.label` after the controls. For each
marked day, wrap a `dt` (day text with the full date as `aria-label`) and a `dd` (description)
in a `div`. Update the list when the displayed month changes.

For a read-only selection, set `aria-readonly="true"` on the grid and skip selection updates
on day activation. Keep day focus, availability, markers and navigation intact.

Call `connectCalendarNavigation(header, month, browse)` on the div containing the three buttons.
It handles both arrows and the month and year chooser. To enable the optional Today action,
pass the button after the table as the fourth argument. The helper uses `month.today.disabled`
to enforce the bounds and calls `browse(month.today.date, true)` on activation.
In `browse(date, focusDay)`, rebuild the view with that cursor and focus the active day if
requested. Run the returned cleanup function before reconnecting for a new month or removing
the header.
For a clear action, append a labeled `type="button"` directly to the group after the grid,
count and any Today button. Set `aria-disabled="true"` and guard activation when empty or
read-only. Clear the date or both endpoints and redraw with the current cursor.
To disable selection, set `aria-disabled="true"` on the group and clear button and
`aria-readonly="true"` on the grid. Let available days inherit the group state. Keep
navigation enabled with `aria-disabled="false"` on usable navigation buttons. Guard day
and clear actions, suppress previews and preserve both endpoints.
For day keydowns, call `month.move(event.key, rtl, event.shiftKey)`. When it returns a date,
prevent the default action, rebuild the month with that cursor and focus the active day.

With `showWeekNumbers: true` and a Monday start, `month.weekNumbers` supplies the extra column.
Prepend `<th scope="col" data-week-number>W</th>` with its `label` as `aria-label`. For each
entry in `weekNumbers.rows`, prepend a `<th scope="row">` with the entry's `label` as
`aria-label`, its `text` and an optional `<span>` for `year`. Use an empty `<td>` for a null
entry. Omit the column when `month.weekNumbers` is undefined.

For ranges, set `aria-multiselectable="true"` on the grid. Import `nextCalendarRange` and
`calendarRangePart` from the same module. Start with `range = { start: '', end: '' }`.
On activation within bounds, assign `range = nextCalendarRange(range, date, isDateDisabled, limits)`
and update the output. Pass the same optional limits object (for example, `{ minDays: 3, maxDays: 7 }`)
for preview and selection. For each day, use `calendarRangePart(range, date)` as the cell's
`data-range` (`start`, `middle`, `end` or `single` for a pending start or one-day range).
Mark all these cells `aria-selected="true"`. For an undefined result remove `data-range`
and set `aria-selected="false"`.

To preview a pending range, call `nextCalendarRange` with the hovered or focused day without
saving the result. If it has an end, use `calendarRangePart` on that result for each cell's
`data-preview`. Keep `data-range` and `aria-selected` tied to the actual selection. Remove
`data-preview` when the preview ends.

For a conflict message, call `calendarRangeDetails` instead with the same arguments.
Its `range` is the same result. When `limit` is `tooShort` or `tooLong`, explain the minimum
or maximum day count. Otherwise, `disabledDate` identifies the first intervening block
when present. Show the formatted date and optional reason in the status output. Add
`data-range-conflict` to that output to reserve two lines.

For a count, place an `<output aria-atomic="true"></output>` directly after the table.
Use `calendarRangeDays` from the same module on the valid preview or otherwise on the saved
range. Label previews explicitly and clear the output when the result is `undefined`.
