# Duration

Show the length of a recording, a wait or a task in running text or a table. Use
[Timestamp](timestamp.md) for a point in time and [TimeField](time-field.md) for clock input.

## HTML

Load `base.css` and `components/duration.css`. For a digital readout, hide the digits from
screen readers and give them the localized duration in full units.

```html
<div data-s2g-theme="daylight">
  Playback time
  <time class="s2g-duration" id="playback" lang="en-US" dir="auto" datetime="PT249S">
    <bdi dir="ltr" aria-hidden="true">04:09</bdi>
    <span class="s2g-duration-spoken">4 minutes, 9 seconds</span>
  </time>
</div>
<script type="module">
  import { formatDuration } from '@slop2gether/theme/components/duration.mjs';

  const playback = document.querySelector('#playback');
  const { dateTime, label, spokenLabel } = formatDuration(249, {
    locale: playback.lang,
    unitDisplay: 'digital',
  });
  playback.dateTime = dateTime;
  playback.querySelector('bdi').textContent = label;
  playback.querySelector('.s2g-duration-spoken').textContent = spokenLabel;
</script>
```

## React

```tsx
import { Duration } from '@slop2gether/react';

export function RecordingLength() {
  return <Duration seconds={97449} locale="en-US" unitDisplay="digital" />;
}
```

## Behavior

- Pass total seconds as a non-negative safe integer. Invalid values throw a `RangeError`.
- `unitDisplay` defaults to `short`. Use `long` for full names. Both omit zero units unless
  the entire duration is zero, which displays zero seconds. In HTML, set the text of the
  `time` element directly to `label` for these formats.
- Use `digital` for `MM:SS` below one hour and `HH:MM:SS` from one hour onward. Hours
  keep counting past 24, so 97,449 seconds displays as `27:04:09`. Only this format returns
  a separate `spokenLabel`. React renders it automatically.
- Both APIs use `Intl.NumberFormat` for digits and units and `Intl.ListFormat` for unit lists.
- The locale defaults to the runtime locale. Use the same explicit locale on the server
  and client for hydration. React sets `lang` from it and forwards attributes and the
  ref to the read-only `time` element.

Try the [interactive example](../examples/gallery/Duration.example.tsx).
