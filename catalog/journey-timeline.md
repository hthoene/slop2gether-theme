# JourneyTimeline

Use for the stops of one selected journey. Compare departure, arrival, duration and change count
together in the results first. Keep the results mounted in a
[MobileNavigationStack](mobile-navigation-stack.md) when opening the journey on a phone.

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-journey-timeline" role="list" aria-label="Ropewalk to East Pier">
    <li>
      <div><strong>Tram 4 to Fish Market</strong><span>1 min late · 3 min ride</span></div>
      <ol role="list">
        <li>
          <div>
            <time datetime="08:07">08:07</time>
            <s><time datetime="08:06" aria-label="Scheduled 08:06">08:06</time></s>
          </div>
          <span>Ropewalk</span>
        </li>
        <li>
          <div>
            <time datetime="08:10">08:10</time>
            <s><time datetime="08:09" aria-label="Scheduled 08:09">08:09</time></s>
          </div>
          <span>Fish Market</span>
        </li>
      </ol>
      <p>4 min to change · Walk to berth B</p>
    </li>
    <li>
      <div><strong>Ferry F2 to Seal Point</strong><span>8 min</span></div>
      <ol role="list">
        <li><time datetime="08:14">08:14</time><span>Fish Market</span></li>
        <li><time datetime="08:18">08:18</time><span>Dry Dock</span></li>
        <li><time datetime="08:22">08:22</time><span>East Pier</span></li>
      </ol>
    </li>
  </ol>
</div>
```

- List legs in travel order. Name the line and its direction, including when you get off early.
  Use the optional detail for the time aboard. Include boarding, intermediate and alighting stops.
- Repeat the interchange with its arrival and onward departure. Give the available time and
  walking directions in `transferAfter`. The final leg omits this paragraph.
- Supply valid HTML `dateTime` values. Set `time` to localize the visible time or flag a day change.
  Set `--s2g-journey-time-width` for wider labels and `--s2g-journey-track` to tint the connectors.
- The lists are read in document order without extra focus stops. Provide an accessible name
  for the journey. Keep navigation controls outside the timeline.

## React

```tsx
import { JourneyTimeline } from '@slop2gether/react';

<JourneyTimeline
  aria-label="Ropewalk to East Pier"
  legs={[
    {
      id: 'tram',
      service: 'Tram 4 to Fish Market',
      detail: '1 min late · 3 min ride',
      stops: [
        {
          id: 'ropewalk',
          name: 'Ropewalk',
          dateTime: '08:07',
          scheduled: { time: '08:06', dateTime: '08:06' },
        },
        {
          id: 'market',
          name: 'Fish Market',
          dateTime: '08:10',
          scheduled: { time: '08:09', dateTime: '08:09' },
        },
      ],
      transferAfter: '4 min to change · Walk to berth B',
    },
    {
      id: 'ferry',
      service: 'Ferry F2 to Seal Point',
      detail: '8 min',
      stops: [
        { id: 'market', name: 'Fish Market', dateTime: '08:14' },
        { id: 'dock', name: 'Dry Dock', dateTime: '08:18' },
        { id: 'pier', name: 'East Pier', dateTime: '08:22' },
      ],
    },
  ]}
/>;
```

Use stable IDs for legs within the journey and stops within each leg. An empty `legs` array
renders nothing. The application supplies the timetable, transfer times and empty state.

Use the expected time first. Add `scheduled` on changed stops and localize `scheduledLabel`
(default “Scheduled”). Include dates across midnight. Calculate transfer time from expected
times and exclude unavailable connections from results. When inspecting a cancelled leg from
a [DepartureBoard](departure-board.md), set its `cancelledLabel` to replace the detail
(`<strong data-cancelled>Cancelled</strong>` in HTML). Show only scheduled stops for that leg.
