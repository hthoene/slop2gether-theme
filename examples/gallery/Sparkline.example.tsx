import { useState } from 'react';
import { Metric, SegmentedControl, Sparkline, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const trends = [
  {
    label: 'Orders',
    goal: 90,
    range: { label: 'Range', lower: 70, upper: 100 },
    readings: [34, 45, 37, 56, 49, 51, 42, 63, 54, 72, 66, 75, 62, 86],
  },
  {
    label: 'Returns',
    goal: 10,
    range: { label: 'Range', lower: 4, upper: 16 },
    readings: [15, 11, 12, 8, 14, 17, 12, 10, 14, 11, 8, 10, 7, 5],
  },
];

type TrendProps = (typeof trends)[number] & {
  days: number;
  missing: boolean;
  shared: boolean;
  showTargets: boolean;
  showRanges: boolean;
};

function Trend({
  label,
  readings,
  goal,
  range,
  days,
  missing,
  shared,
  showTargets,
  showRanges,
}: TrendProps) {
  const values = readings
    .slice(-days)
    .map((value, index) => (missing && index === days - 4 ? null : value));
  const summary = `${label} over ${days} days, from ${values[0]} to ${values.at(-1)}.`;
  const limits = showRanges ? ` · ${range.label} ${range.lower}–${range.upper}` : '';
  return (
    <Metric
      label={label}
      comparison={{ text: `Target ${goal}${limits}` }}
      value={
        <span className="row">
          {readings[readings.length - 1]}
          <Sparkline
            values={values}
            target={showTargets ? { label: 'Target', value: goal } : undefined}
            targetRange={showRanges ? range : undefined}
            min={shared ? 0 : undefined}
            max={shared ? 100 : undefined}
            label={missing ? `${summary} No reading three days ago.` : summary}
          />
        </span>
      }
    />
  );
}

function SparklineDemo() {
  const [period, setPeriod] = useState('14');
  const [scale, setScale] = useState('auto');
  const [missing, setMissing] = useState(true);
  const [showTargets, setShowTargets] = useState(true);
  const [showRanges, setShowRanges] = useState(true);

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
      <label className="row">
        Show target lines
        <Switch
          checked={showTargets}
          onChange={(event) => setShowTargets(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Show target ranges
        <Switch
          checked={showRanges}
          onChange={(event) => setShowRanges(event.currentTarget.checked)}
        />
      </label>
      {trends.map((trend) => (
        <Trend
          key={trend.label}
          {...trend}
          days={Number(period)}
          missing={missing}
          shared={scale === 'shared'}
          showTargets={showTargets}
          showRanges={showRanges}
        />
      ))}
    </div>
  );
}

export default {
  group: 'Data',
  render: SparklineDemo,
  icon: 'M2 16l5-7 4 5 5-9 3 6 3-3',
} satisfies Example;
