import { useState } from 'react';
import { LineChart, SegmentedControl, Slider, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const readings = [
  { time: 6, today: -3, yesterday: -1 },
  { time: 7, today: 0, yesterday: 0 },
  { time: 10, today: 7, yesterday: null },
  { time: 12, today: 3, yesterday: 6 },
  { time: 14, today: 7, yesterday: 4 },
  { time: 17, today: 5, yesterday: 1 },
  { time: 18, today: 1, yesterday: -2 },
  { time: 20, today: null, yesterday: -3 },
];

function temperatures(day: 'today' | 'yesterday') {
  return readings.map((reading) => ({
    time: reading.time,
    label: `${String(reading.time).padStart(2, '0')}:00`,
    value: reading[day],
  }));
}

const series = [
  { label: 'Today', items: temperatures('today') },
  { label: 'Yesterday', items: temperatures('yesterday') },
];

function formatTemperature(value: number) {
  return `${value} °C`;
}

function LineChartDemo() {
  const [day, setDay] = useState('Compare');
  const [interactive, setInteractive] = useState(true);
  const [showDifference, setShowDifference] = useState(false);
  const [showTarget, setShowTarget] = useState(true);
  const [showTargetDifference, setShowTargetDifference] = useState(false);
  const [showRange, setShowRange] = useState(false);
  const [showRangeStatus, setShowRangeStatus] = useState(false);
  const [showZero, setShowZero] = useState(true);
  const [highlightLatest, setHighlightLatest] = useState(true);
  const [highlightExtremes, setHighlightExtremes] = useState(false);
  const [target, setTarget] = useState(2);

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Day"
        items={[
          { value: 'Compare', label: 'Compare' },
          { value: 'Today', label: 'Today' },
          { value: 'Yesterday', label: 'Yesterday' },
        ]}
        value={day}
        onValueChange={setDay}
      />
      <div className="row">
        <label className="row">
          Explore by time
          <Switch
            checked={interactive}
            onChange={(event) => setInteractive(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Show difference between days
          <Switch
            checked={showDifference}
            disabled={day !== 'Compare'}
            onChange={(event) => setShowDifference(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Show target
          <Switch
            checked={showTarget}
            onChange={(event) => setShowTarget(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Show difference from target
          <Switch
            checked={showTargetDifference}
            disabled={!showTarget}
            onChange={(event) => setShowTargetDifference(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Show range
          <Switch
            checked={showRange}
            onChange={(event) => setShowRange(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Show range status
          <Switch
            checked={showRangeStatus}
            disabled={!showRange}
            onChange={(event) => setShowRangeStatus(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Show zero line
          <Switch
            checked={showZero}
            onChange={(event) => setShowZero(event.currentTarget.checked)}
          />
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
      </div>
      <Slider
        label="Target temperature"
        min={-6}
        max={10}
        value={target}
        disabled={!showTarget && !showRange}
        formatValue={formatTemperature}
        onChange={(event) => setTarget(event.currentTarget.valueAsNumber)}
      />
      <LineChart
        label="Outdoor temperature"
        interactive={interactive}
        showDifference={showDifference}
        showTargetDifference={showTargetDifference}
        targetDifferenceLabel="vs target"
        formatDifference={(value) => `${value > 0 ? '+' : ''}${formatTemperature(value)}`}
        min={-4}
        max={8}
        zeroLine={showZero}
        highlightLatest={highlightLatest}
        highlightExtremes={highlightExtremes}
        {...(day === 'Compare' ? { series } : { items: series[day === 'Today' ? 0 : 1].items })}
        showTargetRangeStatus={showRangeStatus}
        targetRange={
          showRange ? { label: 'Target range', lower: target - 2, upper: target + 2 } : undefined
        }
        target={showTarget ? { label: 'Target', value: target } : undefined}
        formatValue={formatTemperature}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: LineChartDemo,
  icon: 'M3 3v18h18 M6 15l5-6 4 3 6-8',
} satisfies Example;
