import {
  BarChart,
  DataTable,
  Figure,
  Heatmap,
  Histogram,
  LineChart,
  ScatterPlot,
} from '@slop2gether/react';
import {
  closedSeconds,
  closures,
  days,
  hours,
  hoursAndMinutes,
  longest,
  median,
  minutesAndSeconds,
  minutesClosed,
  period,
  total,
  trains,
} from './crossing-data';

const source = `Source: Sallow Lane closure log, ${period}`;
const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

export function HourlyClosures() {
  return (
    <Figure
      className="crossing-hours"
      caption="Trains start at 8 am on Sunday. A closure that runs past the hour counts in both hours."
      credit={source}
    >
      <Heatmap
        caption={`Figure 1. Minutes closed in each hour, ${period}`}
        rowHeading="From"
        columns={days}
        rows={hours.map((hour) => ({
          label: clock(hour),
          values: days.map((_, day) => minutesClosed(day, hour, hour + 1)),
        }))}
        scale={[
          { from: 0, label: '0–9 min' },
          { from: 10, label: '10–14 min' },
          { from: 15, label: '15–19 min' },
          { from: 20, label: '20 min or more' },
        ]}
      />
    </Figure>
  );
}

export function ClosureLengths() {
  const bins = [1, 2, 3, 4, 5, 6, 7, 8].map((from) => ({
    label: `${from}–${from + 1}`,
    count: closures.filter(({ seconds }) => Math.floor(seconds / 60) === from).length,
  }));
  return (
    <Figure
      heading={`Figure 2. Closures by length in minutes, ${period}`}
      caption={`All ${closures.length} closures. A closure of exactly two minutes counts under 2–3.`}
      credit={source}
    >
      <Histogram
        bins={bins.map(({ count }) => count)}
        binLabels={bins.map(({ label }) => label)}
        label={`Closures by length in minutes. ${bins
          .map(({ label, count }) => `${label.replace('–', ' to ')}: ${count}`)
          .join('. ')}.`}
      />
    </Figure>
  );
}

export function ClosuresByTrain() {
  return (
    <Figure
      heading={`Figure 4. Median closure by kind of train, minutes and seconds, ${period}`}
      credit={source}
    >
      <BarChart
        aria-label="Median closure by kind of train"
        max={420}
        items={trains.map(({ id, label, closures }) => ({ id, label, value: median(closures) }))}
        formatValue={(value) => `${minutesAndSeconds(value)} min`}
      />
    </Figure>
  );
}

// Minutes closed in each two-hour period from 7 am, as printed in the county's count.
const countyCount = [23, 21, 19, 19, 25, 26];

export function SinceCountyCount() {
  const periods = countyCount.map((value, index) => {
    const from = 7 + index * 2;
    const label = `${clock(from)}–${clock(from + 2)}`;
    return { time: from, label, before: value, now: minutesClosed(2, from, from + 2) };
  });
  return (
    <Figure
      credit={
        <>
          Sources: county highways count, 13 October 2021. Sallow Lane closure log, 7 October 2026
        </>
      }
    >
      <LineChart
        label="Figure 5. Minutes closed in each two-hour period, one Wednesday in each year"
        timeLabel="Period"
        min={0}
        max={40}
        showDifference
        differenceLabel="Change"
        formatDifference={(value) => `${value > 0 ? '+' : ''}${value} min`}
        formatValue={(value) => `${value} min`}
        series={[
          {
            label: '2021',
            items: periods.map(({ time, label, before }) => ({ time, label, value: before })),
          },
          {
            label: '2026',
            items: periods.map(({ time, label, now }) => ({ time, label, value: now })),
          },
        ]}
      />
    </Figure>
  );
}

export function SchoolQueue() {
  const items = closures
    .filter(({ day, time }) => day < 5 && time >= '08:15' && time < '08:45')
    .sort((a, b) => a.seconds - b.seconds)
    .map(({ day, time, seconds, vehicles }) => ({
      label: `${days[day]} ${time}`,
      x: seconds / 60,
      y: vehicles,
    }));
  return (
    <Figure
      className="crossing-table"
      caption="Vehicles waiting on the town side when the barriers lifted, shortest closure first."
      credit={source}
    >
      <ScatterPlot
        label={`Figure 6. Length of closure and queue, weekdays 08:15 to 08:45, ${period}`}
        itemHeading="Barriers down"
        items={items}
        xAxis={{
          label: 'Closed',
          unit: 'min',
          min: 0,
          format: (value) => minutesAndSeconds(value * 60),
          formatTick: String,
        }}
        yAxis={{ label: 'Queue', unit: 'vehicles', min: 0 }}
      />
    </Figure>
  );
}

const lengths = [
  { label: 'Under 2 min', from: 0, to: 120 },
  { label: '2 to 4 min', from: 120, to: 240 },
  { label: '4 min or more', from: 240, to: Infinity },
];

export function PeopleOnFoot() {
  const rows = [...lengths, { label: 'All closures', from: 0, to: Infinity }].map((band) => {
    const list = closures.filter(({ seconds }) => seconds >= band.from && seconds < band.to);
    const waited = total(list, (closure) => closure.waited);
    const footbridge = total(list, (closure) => closure.footbridge);
    const turnedBack = total(list, (closure) => closure.turnedBack);
    const values = [waited + footbridge + turnedBack, waited, footbridge, turnedBack];
    return (
      <tr key={band.label}>
        <th scope="row">{band.label}</th>
        {values.map((value, index) => (
          <td key={index} data-numeric>
            {value.toLocaleString('en')}
          </td>
        ))}
      </tr>
    );
  });
  return (
    <Figure className="crossing-table" credit={source}>
      <DataTable caption={`Table 1. People who reached the closed crossing on foot, ${period}`}>
        <thead>
          <tr>
            <th scope="col">Closure</th>
            {['Arrived', 'Waited', 'Used bridge', 'Turned back'].map((heading) => (
              <th key={heading} scope="col" data-numeric>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{rows.slice(0, -1)}</tbody>
        <tfoot>{rows.slice(-1)}</tfoot>
      </DataTable>
    </Figure>
  );
}

type SummaryRow = { label: string; closures: typeof closures };

function SummaryTable({
  caption,
  first,
  rows,
}: Record<'caption' | 'first', string> & {
  rows: SummaryRow[];
}) {
  return (
    <Figure
      className="crossing-table"
      caption="Closed time in hours and minutes. Median and longest closure in minutes and seconds."
      credit={source}
    >
      <DataTable caption={caption}>
        <thead>
          <tr>
            <th scope="col">{first}</th>
            {['Count', 'Closed', 'Share', 'Median', 'Longest'].map((heading) => (
              <th key={heading} scope="col" data-numeric>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, closures }) => (
            <Summary key={label} label={label} closures={closures} />
          ))}
        </tbody>
        <tfoot>
          <Summary label="Whole week" closures={closures} />
        </tfoot>
      </DataTable>
    </Figure>
  );
}

function Summary({ label, closures }: SummaryRow) {
  const seconds = total(closures, (closure) => closure.seconds);
  return (
    <tr>
      <th scope="row">{label}</th>
      <td data-numeric>{closures.length}</td>
      <td data-numeric>{hoursAndMinutes(seconds)}</td>
      <td data-numeric>{Math.round((100 * seconds) / closedSeconds)}%</td>
      <td data-numeric>{minutesAndSeconds(median(closures))}</td>
      <td data-numeric>{minutesAndSeconds(longest(closures))}</td>
    </tr>
  );
}

export function WeekTables() {
  return (
    <>
      <SummaryTable
        caption={`Table 2. Closures by kind of train, ${period}`}
        first="Train"
        rows={trains}
      />
      <SummaryTable
        caption={`Table 3. Closures by day, ${period}`}
        first="Day"
        rows={days.map((name, day) => ({
          label: `${name} ${day + 5}`,
          closures: closures.filter((closure) => closure.day === day),
        }))}
      />
    </>
  );
}
