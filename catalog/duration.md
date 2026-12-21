# Duration

Show the length of a recording, a wait or a task in running text or a table. Use
[Timestamp](timestamp.md) for a point in time and [TimeField](time-field.md) for clock input.

## HTML

Load `base.css` and `components/duration.css`. Keep the machine-readable duration and the
visible label in sync when the value changes.

```html
<div data-s2g-theme="daylight">
  Playback time
  <time class="s2g-duration" id="playback" lang="en-US" dir="auto" datetime="PT4345S">
    1 hr, 12 min, 25 sec
  </time>
</div>
<script type="module">
  import { formatDuration } from '@slop2gether/theme/components/duration.mjs';

  const playback = document.querySelector('#playback');
  const { dateTime, label } = formatDuration(4345, { locale: playback.lang });
  playback.dateTime = dateTime;
  playback.textContent = label;
</script>
```

## React

```tsx
import { Duration } from '@slop2gether/react';

export function RecordingLength() {
  return <Duration seconds={4345} locale="de-DE" unitDisplay="long" />;
}
```

## Behavior

- Pass total seconds as a non-negative safe integer. Invalid values throw a `RangeError`.
  Hours can exceed 23. Zero units are omitted unless the entire duration is zero, which
  displays zero seconds.
- `unitDisplay` defaults to `short`. Use `long` for full names. Both APIs use
  `Intl.NumberFormat` for digits and units and `Intl.ListFormat` for separators.
- The locale defaults to the runtime locale. Use the same explicit locale on the server
  and client for hydration. React sets `lang` from it and forwards attributes and the
  ref to the read-only `time` element.

Try the [interactive example](../examples/gallery/Duration.example.tsx).
