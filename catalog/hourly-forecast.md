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
          <th scope="row"><time datetime="2027-06-14T05:00">05:00</time></th>
          <td>
            <span data-rain>
              <span aria-hidden="true"><span style="inline-size: 60%"></span></span>
              60%
            </span>
          </td>
          <td>11°C</td>
          <td>24 km/h</td>
        </tr>
        <tr>
          <th scope="row"><time datetime="2027-06-14T05:41">05:41</time></th>
          <td colspan="3"><span>Sunrise</span></td>
        </tr>
        <tr>
          <th scope="row"><time datetime="2027-06-14T06:00">06:00</time></th>
          <td>
            <span data-rain>
              <span aria-hidden="true"><span style="inline-size: 70%"></span></span>
              70%
            </span>
          </td>
          <td>12°C</td>
          <td>23 km/h</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

- Show rain probability for the hour starting at each row time. Match the bar width to the
  percentage on a 0–100 scale. Keep temperature and wind units with every reading.
- Insert sunrise and sunset as named rows at their exact local times. Keep all hourly
  readings, even when an event falls on the hour. For a suggested walk, compare both ends
  of the interval with daylight and state the result in text beside the walk.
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
          dateTime: '2027-06-14T05:00',
          time: '05:00',
          rainChance: 60,
          temperature: '11°C',
          wind: '24 km/h',
        },
        { event: 'sunrise', dateTime: '2027-06-14T05:41', time: '05:41' },
        {
          dateTime: '2027-06-14T06:00',
          time: '06:00',
          rainChance: 70,
          temperature: '12°C',
          wind: '23 km/h',
        },
      ]}
    />
  );
}
```

Pass `ForecastHour` readings and optional `ForecastSunEvent` rows (`event: 'sunrise'` or
`'sunset'`) together in chronological order. Use unique ISO date-times per row type.
Include offsets and distinguish repeated local hours in the displayed time when clocks change.
Format temperature and wind in the app. Supply `rainChance` in percent and use `null` for
missing readings. Missing readings and invalid probabilities display a dash.
Override `labels` keys `time`, `rain`, `temperature`,
`wind`, `sunrise`, `sunset` and `missing` to translate the table. An empty array renders nothing,
so provide a message in the app if a forecast is unavailable.
