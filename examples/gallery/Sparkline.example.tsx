import { useState } from 'react';
import { Metric, SegmentedControl, Sparkline, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const trends = [
  {
    label: 'Net subscribers · Web',
    delayed: false,
    goal: 12,
    range: { label: 'Range', lower: 8, upper: 14 },
    readings: [-8, -3, 5, 2, -4, 3, 15, 6, -8, -2, 4, 10, 7, 15],
  },
  {
    label: 'Net subscribers · Mobile',
    delayed: true,
    goal: 0,
    range: { label: 'Range', lower: -2, upper: 2 },
    readings: [6, 3, -3, -6, -1, 4, 8, 3, -2, -7, -4, -3, 1, 0],
  },
];

type TrendProps = (typeof trends)[number] & {
  days: number;
  missing: boolean;
  shared: boolean;
  showTargets: boolean;
  showTargetDifference: boolean;
  showRanges: boolean;
  showRangeStatus: boolean;
  showZero: boolean;
  highlightLatest: boolean;
  highlightExtremes: boolean;
};

function Trend({
  label,
  readings,
  delayed,
  goal,
  range,
  days,
  missing,
  shared,
  showTargets,
  showTargetDifference,
  showRanges,
  showRangeStatus,
  showZero,
  highlightLatest,
  highlightExtremes,
}: TrendProps) {
  const lag = missing && delayed ? 2 : 0;
  const values = readings.slice(-days).map((value, index) => {
    if (missing && index === days - 4) return null;
    return index >= days - lag ? null : value;
  });
  const latest = values.at(-1 - lag);
  const summary = `${label} over ${days} days, from ${values[0]} to ${latest}.`;
  const gaps = lag
    ? ' Last reading two days ago. No reading three days ago.'
    : ' No reading three days ago.';
  const comparison = [
    showTargets && `Target ${goal}`,
    showRanges && `${range.label} ${range.lower}–${range.upper}`,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <Metric
      label={lag ? `${label} (${lag} days ago)` : label}
      comparison={comparison ? { text: comparison } : undefined}
      value={
        <span className="row">
          {latest}
          <Sparkline
            values={values}
            target={showTargets ? { label: 'Target', value: goal } : undefined}
            showTargetDifference={showTargetDifference}
            targetDifferenceLabel="vs target"
            targetRange={showRanges ? range : undefined}
            showTargetRangeStatus={showRangeStatus}
            zeroLine={showZero}
            highlightLatest={highlightLatest}
            highlightExtremes={highlightExtremes}
            min={shared ? -10 : undefined}
            max={shared ? 20 : undefined}
            label={missing ? summary + gaps : summary}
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
  const [showTargetDifference, setShowTargetDifference] = useState(true);
  const [showRanges, setShowRanges] = useState(true);
  const [showRangeStatus, setShowRangeStatus] = useState(true);
  const [showZero, setShowZero] = useState(true);
  const [highlightLatest, setHighlightLatest] = useState(true);
  const [highlightExtremes, setHighlightExtremes] = useState(true);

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
          { value: 'shared', label: 'Shared −10 to 20' },
        ]}
        value={scale}
        onValueChange={setScale}
      />
      <label className="row">
        Missing days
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
        Show difference from target
        <Switch
          checked={showTargetDifference}
          disabled={!showTargets}
          onChange={(event) => setShowTargetDifference(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Show target ranges
        <Switch
          checked={showRanges}
          onChange={(event) => setShowRanges(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Show range status
        <Switch
          checked={showRangeStatus}
          disabled={!showRanges}
          onChange={(event) => setShowRangeStatus(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Show zero line
        <Switch checked={showZero} onChange={(event) => setShowZero(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Highlight latest reading
        <Switch
          checked={highlightLatest}
          onChange={(event) => setHighlightLatest(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Highlight lows and highs
        <Switch
          checked={highlightExtremes}
          onChange={(event) => setHighlightExtremes(event.currentTarget.checked)}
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
          showTargetDifference={showTargetDifference}
          showRanges={showRanges}
          showRangeStatus={showRangeStatus}
          showZero={showZero}
          highlightLatest={highlightLatest}
          highlightExtremes={highlightExtremes}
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
