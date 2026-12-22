# DepartureBoard

Show the next departures at one stop without asking for a destination. Name the stop above the
board. Use [JourneyTimeline](journey-timeline.md) for all stops from boarding to the terminus.

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-departure-board" role="list" aria-label="Departures from Fish Market">
    <li>
      <div aria-hidden="true">Fri, 1 Jan 2027</div>
      <button type="button" aria-label="07:42, Bus 16, West Dunes, Fri, 1 Jan 2027, Cancelled">
        <time datetime="2027-01-01T07:42">07:42</time>
        <strong>Bus 16</strong>
        <span>West Dunes</span>
        <strong data-cancelled>Cancelled</strong>
      </button>
    </li>
    <li>
      <button
        type="button"
        aria-label="08:27, Bus 16, Seal Point, Fri, 1 Jan 2027, Scheduled 08:22"
      >
        <time datetime="2027-01-01T08:27">08:27</time>
        <strong>Bus 16</strong>
        <span>Seal Point</span>
        <span>Scheduled <time datetime="2027-01-01T08:22">08:22</time></span>
      </button>
    </li>
  </ol>
</div>
```

- Sort by expected date and time, using scheduled times for cancellations. Keep both directions.
  Prefix the first row of each day with its date and include it in every button's accessible name.
- Open the selected service on button activation. Keep the board mounted in a
  [MobileNavigationStack](mobile-navigation-stack.md) to restore focus and scroll position on return.
- Adjust `--s2g-departure-time-width` and `--s2g-departure-line-width` for local time formats and
  line names. Allow destinations to wrap.

## React

```tsx
import { DepartureBoard } from '@slop2gether/react';

<DepartureBoard
  aria-label="Departures from Fish Market"
  departures={[
    {
      id: 'west-16-0742',
      date: 'Fri, 1 Jan 2027',
      dateTime: '2027-01-01T07:42',
      time: '07:42',
      line: 'Bus 16',
      direction: 'West Dunes',
      cancelledLabel: 'Cancelled',
    },
    {
      id: 'east-16-0822',
      date: 'Fri, 1 Jan 2027',
      dateTime: '2027-01-01T08:27',
      time: '08:27',
      scheduled: { dateTime: '2027-01-01T08:22', time: '08:22' },
      line: 'Bus 16',
      direction: 'Seal Point',
    },
  ]}
  onOpen={(id) => console.log(id)}
/>;
```

Supply localized date and time labels and a machine-readable `dateTime`. The board groups
consecutive matching date labels. Use a unique ID per departure for `onOpen`. An empty array
renders nothing. Supply the empty state in the application.

Pass the expected departure as `time`, `date` and `dateTime`. Include `scheduled` only when
the time changes. Include the original day in `scheduled.time` when it differs. Localize
`scheduledLabel` (default “Scheduled”). For a cancellation keep the original departure and
supply `cancelledLabel` instead. Keep that row available for inspecting the affected stops.
