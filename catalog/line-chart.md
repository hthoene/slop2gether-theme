# LineChart

Show a single measurement over time. Use [BarChart](bar-chart.md) to compare categories.
Give the series a visible caption and pair every time with its value and unit in a description
list. The list wraps into fewer columns on narrow screens. Reading it requires no pointer,
keyboard interaction or color perception.

## HTML

Load `base.css` and `components/line-chart.css`. Keep the decorative plot hidden from assistive
technology. Its first and last times and upper and lower bounds frame the SVG. Position each
point by elapsed time from the start and distance down from the upper bound as percentages
of the respective ranges. Connect adjacent readings only. Keep missing times in the list
with an explicit missing value and leave a gap in the line.

```html
<div data-s2g-theme="keynote">
  <figure class="s2g-line-chart">
    <figcaption>Outdoor temperature</figcaption>
    <div aria-hidden="true">
      <div><bdi>10 °C</bdi><bdi>0 °C</bdi></div>
      <svg>
        <g>
          <line x2="100%" />
          <line x2="100%" y1="50%" y2="50%" />
          <line x2="100%" y1="100%" y2="100%" />
        </g>
        <line x1="0%" y1="80%" x2="25%" y2="30%" />
        <line x1="25%" y1="30%" x2="100%" y2="60%" />
        <circle cx="0%" cy="80%" r="4" />
        <circle cx="25%" cy="30%" r="4" />
        <circle cx="100%" cy="60%" r="4" />
      </svg>
      <div><bdi>09:00</bdi><bdi>13:00</bdi></div>
    </div>
    <dl>
      <div>
        <dt><bdi>09:00</bdi></dt>
        <dd><bdi>2 °C</bdi></dd>
      </div>
      <div>
        <dt><bdi>10:00</bdi></dt>
        <dd><bdi>7 °C</bdi></dd>
      </div>
      <div>
        <dt><bdi>13:00</bdi></dt>
        <dd><bdi>4 °C</bdi></dd>
      </div>
    </dl>
  </figure>
</div>
```

## React

```tsx
import { LineChart } from '@slop2gether/react/line-chart';

export function Temperature() {
  return (
    <LineChart
      label="Outdoor temperature"
      min={0}
      max={10}
      items={[
        { time: 9, label: '09:00', value: 2 },
        { time: 10, label: '10:00', value: 7 },
        { time: 13, label: '13:00', value: 4 },
      ]}
      formatValue={(value) => `${value} °C`}
    />
  );
}
```

- Supply unique numeric times in a consistent unit and localized labels that distinguish
  each timestamp. The chart ignores nonfinite times, sorts chronologically and preserves
  unequal intervals. A single time sits in the middle.
- Optional finite `min` and `max` extend the vertical scale to compare periods consistently.
  The range always includes all finite values. A constant series with no extra range is
  centered. Use `formatValue` for readings and scale labels.
- Supply `null` for a missing reading. Missing and nonfinite values break the line and display
  `missingLabel` (default `No data`). With no finite readings only the caption and list remain.
  An empty series renders nothing.
- Native attributes and the ref target the `figure`. Override `--s2g-line-chart-height`
  (plot height), `--s2g-line-chart-width` (stroke width), `--s2g-line-chart-color`
  (line and points) and `--s2g-line-chart-grid` (guide color) locally or on an ancestor.
