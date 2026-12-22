# WeekView

Compare free time and overlapping appointments across a week or a set of working days.
Use [DayView](day-view.md) for a single day, [MonthView](month-view.md) for a month or
[Calendar](calendar.md) to pick dates.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/week-view.css`.
Use a focusable section for two-axis scrolling. Follow the hour scale with one labelled
group per day, including days without bookings. Repeat the hour rules for every group.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-week-view" aria-label="Studio bookings, 12–13 July" tabindex="0">
    <div aria-hidden="true">
      <div>
        <span style="grid-row: 1">09:00</span>
        <span style="grid-row: 61">10:00</span>
      </div>
    </div>
    <div role="group" aria-label="Monday 12 July">
      <strong><span>Mon 12</span></strong>
      <div>
        <div style="grid-row: 1" aria-hidden="true"></div>
        <div style="grid-row: 61" aria-hidden="true"></div>
        <button type="button" style="grid-row: 1 / span 60">
          <strong>Roundup</strong>
          <bdi dir="ltr">09:00–10:00</bdi>
        </button>
      </div>
    </div>
    <div role="group" aria-label="Tuesday 13 July">
      <strong><span>Tue 13</span></strong>
      <div>
        <div style="grid-row: 1" aria-hidden="true"></div>
        <div style="grid-row: 61" aria-hidden="true"></div>
      </div>
    </div>
  </section>
</div>
```

Use [DayView placement](day-view.md#html) within each day. Place the first hour on row 1
and add 60 rows per hour. Reserve at least 30 rows per button and set the fill to its
actual duration. Connect each button to the appointment details.

## React

```tsx
import { WeekView } from '@slop2gether/react/week-view';
import { useState } from 'react';

function StudioWeek() {
  const [details, setDetails] = useState('');
  return (
    <>
      <WeekView
        label="Studio bookings, 12–13 July"
        startHour={9}
        endHour={14}
        days={[
          {
            id: '2027-07-12',
            label: 'Mon 12',
            events: [{ id: 'sports', title: 'Roundup', start: '09:00', end: '10:00' }],
          },
          { id: '2027-07-13', label: 'Tue 13', events: [] },
        ]}
        onEventClick={(event, day) =>
          setDetails(`${day.label} · ${event.start}–${event.end} · ${event.title}`)
        }
      />
      <output>{details}</output>
    </>
  );
}
```

- Supply `WeekViewDay` entries in display order with unique IDs, concise localized labels
  and [DayView events](day-view.md#react). Split overnight events at midnight. The same
  whole-hour window applies to every day (default 00:00–24:00).
- Keep the week in app state. Change the range label and days together. See
  [Jetty Radio](../examples/gallery/WeekView.example.tsx) for week navigation and a details dialog.
- Arrow keys scroll the focused section. Tab visits events in day and start order. Click,
  tap, Enter or Space passes the original event and day to `onEventClick`. Include the full
  title in details. Native section attributes and the ref apply to the scroll area.
- Day headings stay above their bookings and the time scale stays at the inline start.
  Set `--s2g-week-view-height` for the maximum height and `--s2g-week-view-background` for
  an opaque background. Use the shared `--s2g-day-view-hour`, `--s2g-day-view-lane` and
  `--s2g-day-view-fill` settings for scale, minimum lane width and booking fill.
