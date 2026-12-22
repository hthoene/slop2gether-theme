# HourlyForecast

Show outdoor conditions side by side for each local hour. Name the place and date. Use a
[SegmentedControl](segmented-control.md) for a short list of days and keep the scroll position
when comparing the same hours. For other measurements use [DataTable](data-table.md).

```html
<div data-s2g-theme="daylight">
  <div class="s2g-hourly-forecast" role="region" aria-label="Gullmere Bay, 14 June" tabindex="0">
    <table aria-label="Gullmere Bay, 14 June">
      <thead>
        <tr>
          <th scope="col">Time</th>
          <th scope="col">Rain</th>
          <th scope="col">Temp</th>
          <th scope="col">Wind</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row"><time datetime="2027-06-14T09:00">09:00</time></th>
          <td>
            <span data-rain>
              <span aria-hidden="true"><span style="inline-size: 55%"></span></span>
              55%
            </span>
          </td>
          <td>14°C</td>
          <td>16 km/h</td>
        </tr>
        <tr>
          <th scope="row"><time datetime="2027-06-14T10:00">10:00</time></th>
          <td>
            <span data-rain>
              <span aria-hidden="true"><span style="inline-size: 20%"></span></span>
              20%
            </span>
          </td>
          <td>15°C</td>
          <td>13 km/h</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

- Show rain probability for the hour starting at each row time. Match the bar width to the
  percentage on a 0–100 scale. Keep temperature and wind units with every reading.
- Tab to the region and use arrow keys or Page Up and Page Down to scroll. The header stays
  visible. Set `--s2g-hourly-forecast-height` for the maximum height (default `26rem`) and
  `--s2g-hourly-forecast-rain` for the bar fill (default `--s2g-accent-text`).

## React

```tsx
import { HourlyForecast } from '@slop2gether/react';

function MorningWeather() {
  return (
    <HourlyForecast
      label="Gullmere Bay, 14 June"
      hours={[
        {
          dateTime: '2027-06-14T09:00',
          time: '09:00',
          rainChance: 55,
          temperature: '14°C',
          wind: '16 km/h',
        },
        {
          dateTime: '2027-06-14T10:00',
          time: '10:00',
          rainChance: 20,
          temperature: '15°C',
          wind: '13 km/h',
        },
      ]}
    />
  );
}
```

Pass hours in chronological order with unique ISO date-times. Include offsets and distinguish
repeated local hours in the displayed time when clocks change. Format temperature and wind in
the app. Supply `rainChance` in percent and use `null` for missing readings. Missing readings
and invalid probabilities display a dash. Override `labels` keys `time`, `rain`, `temperature`,
`wind` and `missing` to translate the table. An empty array renders nothing, so provide a
message in the app if a forecast is unavailable.
