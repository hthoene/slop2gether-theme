# MonthView

Find a session by day and start time and open it directly. Use [WeekView](week-view.md)
or [DayView](day-view.md) to compare durations and gaps on an hourly scale.
Use [Calendar](calendar.md) for a date picker.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/month-view.css`.
Build the seven headings and day groups from `calendarMonth(value, { locale: 'en-GB' })`
in `@slop2gether/theme/components/calendar.mjs`. This excerpt starts on Thursday.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-month-view" aria-label="Studio bookings, July 2027">
    <div>
      <strong aria-hidden="true">Monday</strong>
      <strong aria-hidden="true">Tuesday</strong>
      <strong aria-hidden="true">Wednesday</strong>
      <strong aria-hidden="true">Thursday</strong>
      <strong aria-hidden="true">Friday</strong>
      <strong aria-hidden="true">Saturday</strong>
      <strong aria-hidden="true">Sunday</strong>
      <div role="group" aria-label="Thursday 1 July" style="grid-column-start: 4">
        <button type="button" aria-pressed="true" aria-label="Thursday 1 July">
          <span>Thu</span>1
        </button>
        <div>
          <button type="button" aria-label="09:00–10:00 Roundup, Thursday 1 July">
            <bdi dir="ltr">09:00<span>–10:00</span></bdi>
            <bdi>Roundup</bdi>
          </button>
        </div>
      </div>
      <div role="group" aria-label="Friday 2 July">
        <button type="button" aria-pressed="false" aria-label="Friday 2 July">
          <span>Fri</span>2
        </button>
      </div>
    </div>
  </section>
</div>
```

Include every date, even empty days. Set the first column from the first non-empty day in
`weeks[0]`. Bind date buttons to selection, update `aria-pressed` and mark today with
`aria-current="date"`. Group each day’s event buttons in a div in start order. Connect each
to details with the full time range. Keep all dates tabbable until arrow navigation is wired.

## React

```tsx
import { useState } from 'react';
import { MonthView } from '@slop2gether/react/month-view';

function StudioMonth() {
  const [date, setDate] = useState('2027-07-01');
  const [details, setDetails] = useState('');
  return (
    <>
      <MonthView
        label="Studio bookings"
        locale="en-GB"
        value={date}
        onValueChange={setDate}
        events={[
          { date: '2027-07-01', id: 'sports', title: 'Roundup', start: '09:00', end: '10:00' },
        ]}
        onEventClick={(event) => {
          setDate(event.date);
          setDetails(`${event.date} · ${event.start}–${event.end} · ${event.title}`);
        }}
      />
      <output>{details}</output>
    </>
  );
}
```

- Keep the selected ISO date (`YYYY-MM-DD`) in app state. Share it with the month navigation
  and other views. See [Jetty Radio](../examples/gallery/calendar-app.tsx) for editing and drafts.
- Each `MonthViewEvent` adds a local calendar `date` to a [DayView event](day-view.md#react).
  Use unique IDs, 24-hour times and one entry per day for overnight bookings. Only entries in
  the selected month appear. Click, tap, Enter or Space passes the original event to `onEventClick`.
- Tab visits the selected date and every event. On date buttons, arrows select adjacent
  dates or weeks, Home and End select week boundaries, Page Up and Page Down change months
  and Shift with either changes years. Supply `locale`, `weekStartsOn` (0 for Sunday through
  6 for Saturday) or `today` to override calendar defaults.
- Native section attributes and the ref apply to the labelled section. Below 52rem of
  available width days form a scrollable agenda. Set `--s2g-month-view-height` to limit
  its height and `--s2g-month-view-fill` to adjust the event background.
