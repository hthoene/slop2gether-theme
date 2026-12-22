# DayView

Use the hourly grid to find gaps and inspect overlapping appointments on one day.
Compare rooms in [ResourceView](resource-view.md) or days in [WeekView](week-view.md).
Scan a [MonthView](month-view.md) or pick a date with [Calendar](calendar.md). Use
[EventSchedule](event-schedule.md) for a programme that reads as a list.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/day-view.css`.
Each minute occupies one grid row. Place hour labels and rules at rows 1, 61, 121 and
so on, including the closing hour. Place each button at the start minute plus one.
Reserve at least 30 rows even for shorter bookings. Set the actual duration in minutes
for the fill. Bind each button to the matching details in your app.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-day-view" aria-label="Studio bookings for 11 June">
    <div aria-hidden="true">
      <span style="grid-row: 1">10:00</span>
      <span style="grid-row: 61">11:00</span>
    </div>
    <div>
      <div style="--s2g-day-view-columns: 2">
        <div style="grid-row: 1" aria-hidden="true"></div>
        <div style="grid-row: 61" aria-hidden="true"></div>
        <button type="button" style="grid-row: 1 / span 45; --s2g-day-view-lanes: 2">
          <strong>Live set</strong>
          <bdi dir="ltr">10:00–10:45</bdi>
        </button>
        <button
          type="button"
          style="
          grid-row: 16 / span 30;
          --s2g-day-view-lanes: 2;
          --s2g-day-view-index: 1;
          --s2g-day-view-duration: 5;
        "
        >
          <strong>Traffic</strong>
          <bdi dir="ltr">10:15–10:20</bdi>
        </button>
      </div>
    </div>
  </section>
</div>
```

Set `--s2g-day-view-lanes` to the number of parallel targets in an overlapping group and
`--s2g-day-view-index` to the zero-based lane from the inline start. Give the grid the
largest lane count of any group via `--s2g-day-view-columns`. Single bookings use the
full width by default. Keep buttons in start order for Tab and Shift+Tab.

## React

```tsx
import { DayView } from '@slop2gether/react/day-view';
import { useState } from 'react';

function StudioBookings() {
  const [details, setDetails] = useState('');
  return (
    <>
      <DayView
        label="Studio bookings for 11 June"
        startHour={10}
        endHour={11}
        events={[
          { id: 'set', title: 'Live set', start: '10:00', end: '10:45' },
          { id: 'roads', title: 'Traffic', start: '10:15', end: '10:20' },
        ]}
        onEventClick={({ id }) =>
          setDetails(id === 'set' ? 'Studio A · Willow Trio' : 'Booth B · Ferry desk')
        }
      />
      <output>{details}</output>
    </>
  );
}
```

- Supply a unique stable `id`, a short `title` and local `HH:mm` times per event.
  Use `24:00` for the end of the day. Split overnight bookings at midnight before rendering.
  Malformed times, empty intervals and reversed intervals are ignored.
- Set whole hours with `0 <= startHour < endHour <= 24` (defaults 0 and 24). The view clips
  to the visible window and retains original times on buttons. An empty day keeps its grid.
- React sorts by start time and reuses lanes as targets become free. The fill shows booked
  time. The outline includes touch space for short bookings. With many simultaneous events
  scroll horizontally beside the fixed hour labels. Tab moves through all events.
- Click, tap, Enter or Space passes the original event to `onEventClick`. Show the full
  title in details when space is tight. Native attributes and the ref target the section.
- Increase `--s2g-day-view-hour` (minimum and default `6.25rem`) to spread out each hour.
  Adjust `--s2g-day-view-lane` (default `6rem`) for longer titles and
  `--s2g-day-view-fill` for the booked area. Keep both text colors legible.
