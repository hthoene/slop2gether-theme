# ResourceView

Compare rooms, people or equipment for one date. Choose an opening to start a booking
or open a scheduled event. Use [WeekView](week-view.md) to compare dates and
[DayView](day-view.md) to see all events together.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/resource-view.css`.
Keep the [WeekView](week-view.md#html) scroll area, fixed scale and labelled groups.
Use one row per interval. Add a boundary to **every** column at each slot boundary,
booking start and booking end. Span the corresponding rows even for partial slots.
The last scale label marks closing time.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-week-view s2g-resource-view" aria-label="Studios, 14 July" tabindex="0">
    <div aria-hidden="true">
      <div><span>09:00</span><span>09:15</span><span>09:30</span></div>
    </div>
    <div role="group" aria-label="Studio A">
      <strong><span>Studio A</span></strong>
      <div>
        <button type="button" style="grid-row: 1 / 2">
          <strong>Mic check</strong><bdi dir="ltr">09:00–09:15</bdi>
        </button>
        <button
          type="button"
          style="grid-row: 2 / 3"
          data-slot="09:15"
          aria-label="Book 09:15–09:30, Studio A"
        >
          <span aria-hidden="true">+</span><bdi dir="ltr">09:15–09:30</bdi>
        </button>
      </div>
    </div>
    <div role="group" aria-label="Booth B">
      <strong><span>Booth B</span></strong>
      <div>
        <button
          type="button"
          style="grid-row: 1 / 3"
          data-slot="09:00"
          aria-label="Book 09:00–09:30, Booth B"
        >
          <span aria-hidden="true">+</span><bdi dir="ltr">09:00–09:30</bdi>
        </button>
      </div>
    </div>
  </section>
</div>
```

Connect buttons to your editor. Use [DayView lanes](day-view.md#html) for concurrent
events within a resource. Offer openings only outside all occupied intervals.

## React

```tsx
import { ResourceView } from '@slop2gether/react/resource-view';
import { useState } from 'react';

function StudioAvailability() {
  const [selection, setSelection] = useState('');
  return (
    <>
      <ResourceView
        label="Studios, 14 July"
        startTime="09:00"
        endTime="12:00"
        resources={[
          {
            id: 'a',
            label: 'Studio A',
            events: [{ id: 'mic', title: 'Mic check', start: '09:00', end: '09:15' }],
          },
          { id: 'b', label: 'Booth B', events: [] },
        ]}
        onSlotClick={({ start, end }, room) => setSelection(`Book ${room.label} · ${start}–${end}`)}
        onEventClick={(event, room) => setSelection(`${room.label} · ${event.title}`)}
      />
      <output>{selection}</output>
    </>
  );
}
```

- Supply ordered `ResourceViewColumn` entries with unique IDs, concise labels and
  [DayView events](day-view.md#react) for the selected date. Include empty resources.
  Keep date navigation, draft storage and conflict checks in the application.
- Use increasing local `HH:mm` times (default 00:00–24:00). The view clips bookings to
  the window and retains original details. Split overnight events at midnight.
  Empty, reversed and malformed events are ignored.
- Set `slotMinutes` to a positive integer (default 30). Slots start at the window
  opening and split at bookings. Each interval gets equal touch space regardless of
  duration. Compare printed times across the shared rows. Localize `slotLabel` (“Book”)
  for accessible names.
- Tab follows time order within each resource. Left and Right move to the adjoining
  resource at the focused start time. Click, tap, Enter or Space passes the
  selected `ResourceViewSlot` or event and its column to the matching handler. See
  [Jetty Radio](../examples/gallery/calendar-app.tsx) for direct booking and editing.
- Native attributes and the ref target the scroll area. Adjust `--s2g-resource-view-row`
  (minimum and default `3.125rem`), `--s2g-week-view-height`, `--s2g-week-view-background`,
  `--s2g-day-view-lane` and `--s2g-day-view-fill` to fit the surrounding schedule.
