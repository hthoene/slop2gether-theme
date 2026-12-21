# EventSchedule

Use this programme when visitors need to decide which sessions they can attend and
where to meet. Keep simultaneous sessions next to each other. Repeat the time and
meeting point in each row. Use [Calendar](calendar.md) to choose a date or
[ActivityTimeline](activity-timeline.md) for a history of past changes.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/event-schedule.css`.
The latter includes [Section](section.md). Repeat the block containing a date heading
and an ordered list for each day. Set the day headings one level below the programme
heading. Give the time zone once in the introduction if all events share it.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-section s2g-event-schedule">
    <header>
      <h2 class="s2g-section-title">East Quay boatyard open weekend</h2>
      <p class="s2g-section-intro">All times are local to Bristol (BST).</p>
    </header>
    <div>
      <div>
        <h3><time datetime="2027-06-12">Saturday, 12 June 2027</time></h3>
        <ol role="list">
          <li>
            <div class="s2g-event-meta">
              <bdi> <time datetime="10:00">10:00</time> – <time datetime="10:45">10:45</time> </bdi>
              <span>Frame shed</span>
            </div>
            <div>
              <strong>Steam-bending an oak rib</strong>
              <div>Follow the shipwrights from the steam box to the hull.</div>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</div>
```

## React

```tsx
import { EventSchedule } from '@slop2gether/react/event-schedule';

<EventSchedule
  heading="East Quay boatyard open weekend"
  intro="All times are local to Bristol (BST)."
  days={[
    {
      date: '2027-06-12',
      label: 'Saturday, 12 June 2027',
      events: [
        {
          id: 'frames',
          start: '10:00',
          end: '10:45',
          venue: 'Frame shed',
          title: 'Steam-bending an oak rib',
          details: 'Follow the shipwrights from the steam box to the hull.',
        },
      ],
    },
  ]}
/>;
```

- Supply days and events in reading order. Give each day a unique ISO date and a localized
  label. Use a stable event `id` unique within its day. Empty days are omitted. With no
  events the section renders nothing.
- Supply local `HH:mm` values for `start` and optional `end`. Set `startLabel` and `endLabel`
  for other display formats. For overnight sessions use full date-time values and include
  the next day in the visible end label. The component performs no time zone conversion.
- Use inline content for `title` and `venue`. Keep optional `details` brief. The schedule
  adds no tab stops. For directions, a [TextLink](text-link.md) in the venue supports
  Tab and Enter.
- `headingAs` accepts `h1` through `h5` and defaults to `h2`. Native attributes and the
  ref target the section.

## Layout

Below `38rem` of available width, the time and venue move together above the title.
Long venues can take a line of their own. Adjust `--s2g-event-schedule-time-width`
(default `15ch`) for longer clock formats in the wide layout. Use
`--s2g-event-schedule-row-padding` for space within each row and
`--s2g-event-schedule-day-gap` between days. Section tokens control overall spacing and width.
