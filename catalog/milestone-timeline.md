# MilestoneTimeline

Tell a history in chronological order. Give each turning point a date and a heading
that says what changed. Include an image when it helps readers see the change.
Use [ActivityTimeline](activity-timeline.md) for a log of recent actions grouped by day.

```html
<div data-s2g-theme="daylight">
  <h2>Crossing the inlet</h2>
  <ol class="s2g-milestone-timeline" role="list">
    <li>
      <time datetime="1892">1892</time>
      <div>
        <h3>The ferry starts carrying carts</h3>
        <p>A hinged ramp lets farmers roll their produce straight onto the deck.</p>
      </div>
      <figure class="s2g-figure">
        <img src="/ferry.jpg" width="720" height="480" alt="A loaded cart on the ferry ramp" />
        <figcaption>Market day at the north landing.</figcaption>
      </figure>
    </li>
    <li>
      <time datetime="1920">1920</time>
      <div>
        <h3>The first bridge opens</h3>
        <p>Farmers can now reach the market before the morning tide.</p>
      </div>
    </li>
  </ol>
</div>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/milestone-timeline.css`.
The latter includes [Figure](figure.md). Keep the date, heading, paragraph and optional
figure inside the same list item. Use a machine-readable year or date in `datetime`.
Match the heading level to the page outline. Reserve image dimensions, describe the
relevant detail in alt text and use the caption for context or a credit. The list adds
no keyboard commands or tab stops.

Below `30rem` of available width, each item stacks in reading order. At `30rem` dates
align in a column and images follow their paragraphs. From `44rem` images sit beside the
text. An entry without an image uses the remaining space for text up to 65ch.

- Set `--s2g-milestone-timeline-date-width` for longer dates (default `5rem`, capped at 28%).
- Set `--s2g-milestone-timeline-date-color` to change the year ink (default `var(--s2g-text-secondary)`).
- Set `--s2g-milestone-timeline-image-width` to limit the image column (default `20rem`, capped at 32%).
- Set `--s2g-milestone-timeline-gap` for space around the rules (default `var(--s2g-space-5)`).

## React

```tsx
import { MilestoneTimeline } from '@slop2gether/react/milestone-timeline';

<MilestoneTimeline
  items={[
    {
      id: 'ramp',
      dateTime: '1892',
      title: 'The ferry starts carrying carts',
      description: 'A hinged ramp lets farmers roll their produce straight onto the deck.',
      image: (
        <img src="/ferry.jpg" width="720" height="480" alt="A loaded cart on the ferry ramp" />
      ),
      caption: 'Market day at the north landing.',
    },
    {
      id: 'bridge',
      dateTime: '1920',
      title: 'The first bridge opens',
      description: 'Farmers can now reach the market before the morning tide.',
    },
  ]}
/>;
```

Supply a stable `id` per item in reading order. Set `date` for a localized label
such as “May 1920” with `dateTime="1920-05"`. The label defaults to `dateTime`.
Pass inline content for `title` and `description`. An `image` element enables the
optional `caption` and `credit`. Use `headingAs` to change the default `h3`.
Native attributes and the ref target the ordered list. Empty arrays render nothing.
