import { useState } from 'react';
import { BarChart, SegmentedControl, Slider, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const channels = [
  { id: 'search', label: 'Organic search', april: 840, may: 620 },
  { id: 'newsletter', label: 'Email newsletter', april: -320, may: 950 },
  { id: 'links', label: 'Partner referrals', april: -320, may: null },
  { id: 'direct', label: 'Direct traffic', april: 210, may: 210 },
  { id: 'social', label: 'Social media', april: 180, may: 0 },
];

function visits(month: 'april' | 'may') {
  return channels.map((channel) => ({
    id: channel.id,
    label: channel.label,
    value: channel[month],
  }));
}

const series = [
  { label: 'April', items: visits('april') },
  { label: 'May', items: visits('may') },
];

const change = new Intl.NumberFormat('en', { signDisplay: 'exceptZero' });

function formatVisits(value: number) {
  return `${change.format(value)} visits`;
}

function BarChartDemo() {
  const [month, setMonth] = useState('Compare');
  const [showTarget, setShowTarget] = useState(true);
  const [showTargetDifference, setShowTargetDifference] = useState(false);
  const [showRange, setShowRange] = useState(false);
  const [showRangeStatus, setShowRangeStatus] = useState(false);
  const [showZero, setShowZero] = useState(true);
  const [highlightExtremes, setHighlightExtremes] = useState(false);
  const [showDifference, setShowDifference] = useState(false);
  const [target, setTarget] = useState(500);

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Month"
        items={[
          { value: 'Compare', label: 'Compare' },
          { value: 'April', label: 'April' },
          { value: 'May', label: 'May' },
        ]}
        value={month}
        onValueChange={setMonth}
      />
      <div className="row">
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
          Highlight lows and highs
          <Switch
            checked={highlightExtremes}
            onChange={(event) => setHighlightExtremes(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Show difference between months
          <Switch
            checked={showDifference}
            disabled={month !== 'Compare'}
            onChange={(event) => setShowDifference(event.currentTarget.checked)}
          />
        </label>
      </div>
      <Slider
        label="Monthly goal"
        min={-600}
        max={1200}
        step={50}
        value={target}
        disabled={!showTarget && !showRange}
        formatValue={formatVisits}
        onChange={(event) => setTarget(event.currentTarget.valueAsNumber)}
      />
      <BarChart
        aria-label="Monthly change in visits by source"
        {...(month === 'Compare' ? { series } : { items: series[month === 'April' ? 0 : 1].items })}
        min={-400}
        max={1000}
        zeroLine={showZero}
        highlightExtremes={highlightExtremes}
        showDifference={showDifference}
        showTargetDifference={showTargetDifference}
        targetDifferenceLabel="vs target"
        formatDifference={formatVisits}
        target={showTarget ? { label: 'Target', value: target } : undefined}
        showTargetRangeStatus={showRangeStatus}
        targetRange={
          showRange
            ? { label: 'Target range', lower: target - 200, upper: target + 200 }
            : undefined
        }
        missingLabel="Not tracked"
        formatValue={formatVisits}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: BarChartDemo,
  icon: 'M3 3v18 M7 5h14v2H7z M7 11h8v2H7z M7 17h11v2H7z',
} satisfies Example;
