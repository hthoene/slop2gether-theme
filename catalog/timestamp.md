# Timestamp

Use a timestamp for a single instant such as a save or a scheduled delivery. Use
[DateField](date-field.md) or [TimeField](time-field.md) to collect input.

## HTML

Load the base and timestamp styles. Place the full localized text directly inside `time`.
For compact or relative labels, keep the exact date, time and zone in a
[Popover](popover.md) with a unique ID. Reference it as both the target and the description.

```html
<div data-s2g-theme="daylight" lang="en-US">
  <time class="s2g-timestamp" datetime="2026-03-06T09:00:00Z">Mar 6, 2026, 9:00:00 AM UTC</time>
  <time class="s2g-timestamp" datetime="2026-03-06T09:00:00Z" id="saved">
    <button type="button" popovertarget="exact" aria-describedby="exact">5 minutes ago</button>
    <span class="s2g-popover" id="exact" popover="auto">Mar 6, 2026, 9:00:00 AM UTC</span>
  </time>
</div>
<script type="module">
  import { connectPopover } from '@slop2gether/theme/components/popover.mjs';
  import { formatTimestamp } from '@slop2gether/theme/components/timestamp.mjs';

  const time = document.querySelector('#saved');
  const button = time.querySelector('button');
  const panel = time.querySelector('span');
  const disconnect = connectPopover(button, panel);
  let timer;
  function update() {
    const result = formatTimestamp(time.dateTime, {
      locale: 'en-US',
      timeZone: 'UTC',
      relative: true,
    });
    button.textContent = result.label;
    panel.textContent = result.absolute;
    timer = setTimeout(update, result.nextUpdate - Date.now());
  }
  update();
</script>
```

`nextUpdate` is the next label change in Unix milliseconds. Call `clearTimeout(timer)` and
`disconnect()` before removing the pair. For a compact date and time, replace `relative: true`
with `compact: true` and omit the timer. The compact label has no `nextUpdate`.

## React

```tsx
import { Timestamp } from '@slop2gether/react/timestamp';

export function SavedAt() {
  return (
    <Timestamp value="2026-03-06T09:00:00Z" locale="en-US" timeZone="America/New_York" compact />
  );
}
```

- Pass a valid `Date`, Unix milliseconds or an ISO timestamp with an explicit offset or `Z`.
  The ref and native attributes target `time`. Its `dateTime` always identifies the instant in UTC.
- A plain date such as `2027-02-12` shows only the date. The time zone never shifts it.
- `locale` and `timeZone` default to the runtime's Intl settings. Set both explicitly for
  server rendering. The exact label includes seconds and the zone in effect at that instant.
- The full date and time appear by default. Use `compact` in narrow lists or tables for the
  locale's short date and time, without seconds or the zone name.
- `relative` takes precedence over `compact`. Relative labels round to seconds, minutes, hours
  or 24-hour days. The zone only affects the clock reading.
  Use `relativeStyle="short"` with `relative` for labels such as “5 min. ago” or “in 3 hr.”
  In `formatTimestamp`, pass `{ relative: true, relativeStyle: 'short' }`.
  `Intl.RelativeTimeFormat` supports `long` (default), `short` and `narrow`. Some locales use
  the same wording for multiple styles.
- React updates the label automatically. Pass `now` in Unix milliseconds for a fixed reference
  or to share a clock across many rows. For hydration, use the same reference on the server
  and client, then omit it to resume automatic updates.
- Keep compact and relative timestamps outside links and buttons. Press Enter or Space, click or tap to
  reveal the exact time. Repeat, press Escape or tap elsewhere to close it. The exact text
  is also the accessible description. Both modes require the Popover API.

Try the [interactive example](../examples/gallery/Timestamp.example.tsx).
