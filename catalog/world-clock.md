# WorldClock

Compare the local date and time of one event in several places. Label the reference time zone
next to the scheduling fields and keep the cities in a stable order. For one event in one
zone, use [Timestamp](timestamp.md).

```html
<div data-s2g-theme="daylight">
  <p>Soundcheck · 1 Jan 2027 at 02:00 UTC</p>
  <dl class="s2g-world-clock" aria-label="Local soundcheck times">
    <div>
      <dt>
        <bdi>New York</bdi>
        <small><bdi>UTC-5</bdi><strong> · Previous day</strong></small>
      </dt>
      <dd>
        <time datetime="2027-01-01T02:00:00Z">21:00</time>
        <small>Thu, 31 Dec 2026</small>
      </dd>
    </div>
    <div>
      <dt>
        <bdi>Mumbai</bdi>
        <small><bdi>UTC+5:30</bdi></small>
      </dt>
      <dd>
        <time datetime="2027-01-01T02:00:00Z">07:30</time>
        <small>Fri, 1 Jan 2027</small>
      </dd>
    </div>
  </dl>
</div>
```

- Use one definition per city. Use the same start instant for every city.
  Include the year and a text label when the calendar day differs from the reference.
- For dynamic HTML, import `formatWorldClock` from
  `@slop2gether/theme/components/world-clock.mjs`. Call
  `formatWorldClock(value, places, { locale, referenceTimeZone })` to get each place with
  `time`, `date`, `offset` and the signed number of calendar days in `dayChange`.
- Optionally pass `durationMinutes` as a positive whole number of elapsed minutes. Each
  row then includes `end` with the same four fields and an ISO `dateTime`. Both
  `dayChange` values compare against the start date in the reference zone.
  Group the two `time` elements in `<bdi dir="ltr">` inside the definition, separated
  by an arrow. Append the end offset and date in `strong` to their respective labels
  only when they change.
- The list has no keyboard stops. For interactive updates, keep focus on the
  [DateField](date-field.md) or [TimeField](time-field.md) and announce the result politely.
  Show field errors in place of stale times.
- Adjust row padding with `--s2g-world-clock-spacing` and the time size with
  `--s2g-world-clock-size`.

## React

```tsx
import { WorldClock } from '@slop2gether/react';

<WorldClock
  label="45-minute soundcheck starting at 02:00 UTC on 1 Jan 2027"
  value={Date.parse('2027-01-01T02:00Z')}
  durationMinutes={45}
  places={[
    { name: 'New York', timeZone: 'America/New_York' },
    { name: 'Mumbai', timeZone: 'Asia/Kolkata' },
  ]}
/>;
```

Omit `durationMinutes` for a single instant. With a duration, the clock adds elapsed
minutes to the start instant before converting both endpoints to local time. For example,
a 45-minute soundcheck starting at 01:30 in New York on 14 March 2027 ends at 03:15
as the offset changes from UTC-5 to UTC-4.

Pass a valid `Date` or epoch milliseconds. Resolve the event to an instant before rendering.
Use IANA zone names supported by the runtime for seasonal changes and unique name and zone
pairs for the rows. An empty list renders nothing.

`referenceTimeZone` defaults to UTC. Changing it only changes the day comparison. The clock
uses 24-hour time and `locale` comes from `LanguageProvider`, else `en-GB`. Translate the day labels with
`formatDayChange(days)` for nonzero differences. Allow for two calendar days across the
international date line.
