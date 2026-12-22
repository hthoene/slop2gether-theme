# LapTimes

Show completed laps with the most recent first. Keep each split next to the total at that
crossing. Use minutes, seconds and hundredths throughout, including after an hour.
Mark the shortest split in words when times differ. Give tied laps the same treatment.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-lap-times" role="region" aria-label="400 m laps" tabindex="0">
    <table aria-label="400 m laps">
      <thead>
        <tr>
          <th scope="col">Lap</th>
          <th scope="col">Lap time</th>
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">2 <span>Best</span></th>
          <td>01:23.18</td>
          <td>02:47.30</td>
        </tr>
        <tr>
          <th scope="row">1</th>
          <td>01:24.12</td>
          <td>01:24.12</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

Set `--s2g-lap-times-height` to limit the scroll area (default `22rem`). Tab to it and
use arrow keys to scroll under the pinned headings. Keep [buttons](button.md) outside it.
Take a monotonic timestamp on each action. Subtract paused intervals and use animation
frames only to refresh the live readout. Announce completed laps separately from the timer.

## React

```tsx
import { LapTimes } from '@slop2gether/react/lap-times';

export function TrackSession() {
  return <LapTimes label="400 m laps" totalsMs={[84120, 167300]} />;
}
```

Pass nonnegative cumulative milliseconds in chronological order, earliest first.
An empty array renders nothing. The component subtracts adjacent totals after truncating
each to hundredths so the displayed splits add up. Use `formatLapTime(totalMs, previousMs)`
for a matching live split or omit the second argument for the total. Override `labels`
with any of `lap`, `split`, `total` and `best`. The ref and native attributes target
the scroll region.
