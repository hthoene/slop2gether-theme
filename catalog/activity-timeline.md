# ActivityTimeline

Use a timeline to show how a record changed over time. Keep the events in chronological or
reverse chronological order in the DOM so assistive technology follows the same sequence.

```html
<div data-s2g-theme="daylight">
  <ol class="s2g-activity-timeline" role="list" aria-label="Studio notes activity">
    <li>
      <time datetime="2026-03-06T08:15:00Z">6 Mar, 08:15 UTC</time>
      <div><strong>Draft approved</strong></div>
    </li>
    <li>
      <time datetime="2026-03-06T09:00:00Z">6 Mar, 09:00 UTC</time>
      <div>
        <strong>Studio notes sent <bdi data-new>New</bdi></strong>
        Delivered to 1,284 subscribers.
      </div>
    </li>
  </ol>
</div>
```

- Keep each time, event and optional details in one list item. Use a machine-readable timestamp
  with an offset and a visible label formatted for the reader. Include the time zone when relevant.
- Keep `role="list"` so browsers that suppress list semantics when markers are hidden still
  announce the list. The timeline adds no tab stops. Links in details retain native keyboard behavior.
- To flag a new event, put a short, visible `<bdi data-new>New</bdi>` after its title inside
  `strong`. This text lets screen readers announce the label alongside the event without
  relying on color or adding a separate live region.
- Below a list width of 26em the time moves above the event. Long labels and details wrap in both
  layouts. The dots and connecting lines are decorative.

To group events by day, add `data-group-by-day` to the outer list. Each direct `li` contains
a date heading (`h1` through `h6`) followed by a nested `ol.s2g-activity-timeline` with
`role="list"` for that day's events. Match the heading level to the page outline so screen
reader users can navigate by day. Derive dates and clock times in the same time zone.

## React

```tsx
import { ActivityTimeline } from '@slop2gether/react/activity-timeline';

<ActivityTimeline
  aria-label="Studio notes activity"
  groupByDay
  locale="en-GB"
  timeZone="Europe/Berlin"
  items={[
    {
      id: 'sent',
      dateTime: '2026-03-06T09:00:00Z',
      time: '6 Mar, 09:00 UTC',
      event: 'Studio notes sent',
      isNew: true,
      details: 'Delivered to 1,284 subscribers.',
    },
  ]}
  style={{ '--s2g-activity-timeline-time-width': '10rem' }}
/>;
```

Supply a unique, stable `id` per event. The component preserves the supplied order, accepts React
nodes for `event` and `details` and renders nothing for an empty array. Keep `event` visible and
inline inside `strong`. For example, use `Highlight` to mark search terms in both fields.
Native attributes and the ref target the outer `ol`.

Set `isNew: true` on individual items in either layout. Pass `newLabel` to the timeline to
translate the label (default `New`). The application decides which items are new and when to
clear their flags.

By default each event displays its `time` label verbatim. With `groupByDay`, the component groups
consecutive events under a date heading (an unsorted list can repeat a day) and replaces those
labels with clock times. Both come from `dateTime` (an ISO timestamp with `Z` or an explicit
offset) using the same `locale` and `timeZone`. These default to the runtime settings. Pass both
explicitly for consistent server and client rendering. For example, 23:45 UTC on 5 March 2026 and
00:00 UTC on 6 March fall under 6 March in Berlin.

With `groupByDay`, day headings default to `h3`. Set `headingAs` to any level from `h1` to `h6`
without changing the styling. For example, use `headingAs="h4"` under an `h3` section heading.

Set `--s2g-activity-timeline-time-width` for the wide time column (default 9rem, capped at 35%)
and `--s2g-activity-timeline-marker` for the dots (default `var(--s2g-accent-text)`). For standalone
use, load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/activity-timeline.css`.
