# LapTimes

Show completed laps with the most recent first. Keep each split next to the total at that
crossing. Use minutes, seconds and hundredths throughout, including after an hour.
Mark the shortest split in words when times differ. Give tied laps the same treatment.
For a target, show the goal above the table and put the difference in seconds under each
split. Use words for the direction and mark an exact match as “On target”.

```html
<div data-s2g-theme="daylight">
  <p>Lap target 01:24.00</p>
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
          <td>01:23.18 <small>0.82&nbsp;s faster</small></td>
          <td>02:47.30</td>
        </tr>
        <tr>
          <th scope="row">1</th>
          <td>01:24.12 <small>0.12&nbsp;s slower</small></td>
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
  return (
    <>
      <p>Lap target 01:24.00</p>
      <LapTimes label="400 m laps" totalsMs={[84120, 167300]} targetMs={84000} />
    </>
  );
}
```

Pass nonnegative cumulative milliseconds in chronological order, earliest first.
An empty array renders nothing. The component subtracts adjacent totals after truncating
each to hundredths so the displayed splits add up. Use `formatLapTime(totalMs, previousMs)`
for a matching live split or omit the second argument for the total. In another language, pass the
locale as the third argument to match the decimal separator of the table.

Pass `targetMs` in milliseconds to compare every displayed split with the same target,
also truncated to hundredths. Omit it to hide the differences. Nonfinite targets and
values below 10 ms also hide them. Changing the target leaves totals and best laps intact.
Override `labels` with any of `lap`, `split`, `total`, `best`, `faster`, `slower` and `onTarget`.
The ref and native attributes target the scroll region.
