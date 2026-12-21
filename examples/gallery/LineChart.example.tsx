import { useState } from 'react';
import { LineChart, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';

const readings = [
  { time: 6, today: -3, yesterday: -1 },
  { time: 8, today: 0, yesterday: 2 },
  { time: 10, today: 4, yesterday: null },
  { time: 12, today: 3, yesterday: 6 },
  { time: 14, today: 7, yesterday: 4 },
  { time: 16, today: 5, yesterday: 1 },
  { time: 18, today: 1, yesterday: -2 },
  { time: 20, today: -1, yesterday: -3 },
];

function LineChartDemo() {
  const [day, setDay] = useState('Today');

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Day"
        items={[
          { value: 'Yesterday', label: 'Yesterday' },
          { value: 'Today', label: 'Today' },
        ]}
        value={day}
        onValueChange={setDay}
      />
      <LineChart
        label={`Outdoor temperature · ${day}`}
        min={-4}
        max={8}
        items={readings.map(({ time, today, yesterday }) => ({
          time,
          label: `${String(time).padStart(2, '0')}:00`,
          value: day === 'Today' ? today : yesterday,
        }))}
        formatValue={(value) => `${value} °C`}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: LineChartDemo,
  icon: 'M3 3v18h18 M6 15l5-6 4 3 6-8',
} satisfies Example;
