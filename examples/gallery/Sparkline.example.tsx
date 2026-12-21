import { useState } from 'react';
import { Metric, SegmentedControl, Sparkline, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const trends = [
  { label: 'Orders', readings: [34, 45, 37, 56, 49, 51, 42, 63, 54, 72, 66, 75, 62, 86] },
  { label: 'Returns', readings: [15, 11, 12, 8, 14, 17, 12, 10, 14, 11, 8, 10, 7, 5] },
];

function SparklineDemo() {
  const [period, setPeriod] = useState('14');
  const [scale, setScale] = useState('shared');
  const days = Number(period);
  const [missing, setMissing] = useState(false);

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Period"
        items={[
          { value: '7', label: '7 days' },
          { value: '14', label: '14 days' },
        ]}
        value={period}
        onValueChange={setPeriod}
      />
      <SegmentedControl
        label="Scale"
        items={[
          { value: 'auto', label: 'Auto' },
          { value: 'shared', label: 'Shared 0–100' },
        ]}
        value={scale}
        onValueChange={setScale}
      />
      <label className="row">
        Missing day
        <Switch checked={missing} onChange={(event) => setMissing(event.currentTarget.checked)} />
      </label>
      {trends.map(({ label, readings }) => {
        const values = readings
          .slice(-days)
          .map((value, index) => (missing && index === days - 4 ? null : value));
        const summary = `${label} over ${days} days, from ${values[0]} to ${values.at(-1)}.`;
        return (
          <div className="row" key={label}>
            <Metric label={label} value={readings[readings.length - 1]} />
            <Sparkline
              values={values}
              min={scale === 'shared' ? 0 : undefined}
              max={scale === 'shared' ? 100 : undefined}
              label={missing ? `${summary} No reading three days ago.` : summary}
            />
          </div>
        );
      })}
    </div>
  );
}

export default {
  group: 'Data',
  render: SparklineDemo,
  icon: 'M2 16l5-7 4 5 5-9 3 6 3-3',
} satisfies Example;
