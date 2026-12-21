import { useState } from 'react';
import { Button, Meter, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const capacity = 128;
const step = 8;

function Option({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="row">
      {label}
      <Switch
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
    </label>
  );
}

function MeterDemo() {
  const [showThreshold, setShowThreshold] = useState(true);
  const [showDifference, setShowDifference] = useState(true);
  const [showRange, setShowRange] = useState(true);
  const [showRangeStatus, setShowRangeStatus] = useState(false);
  const [used, setUsed] = useState(80);

  return (
    <div className="field-demo">
      <Meter
        label="Storage used"
        value={used}
        max={capacity}
        threshold={showThreshold ? { label: 'Warn at', value: 96 } : undefined}
        showThresholdDifference={showDifference}
        targetRange={showRange ? { label: 'Target range', lower: 48, upper: 88 } : undefined}
        showTargetRangeStatus={showRangeStatus}
        formatValue={(value) => `${value} GB`}
      />
      <div className="row">
        <Button disabled={used === 0} onClick={() => setUsed(used - step)}>
          Free {step} GB
        </Button>
        <Button disabled={used === capacity} onClick={() => setUsed(used + step)}>
          Add {step} GB
        </Button>
      </div>
      <div className="row">
        <Option label="Show threshold" checked={showThreshold} onChange={setShowThreshold} />
        <Option
          label="Show distance"
          checked={showDifference}
          disabled={!showThreshold}
          onChange={setShowDifference}
        />
      </div>
      <div className="row">
        <Option label="Show range" checked={showRange} onChange={setShowRange} />
        <Option
          label="Show range status"
          checked={showRangeStatus}
          disabled={!showRange}
          onChange={setShowRangeStatus}
        />
      </div>
    </div>
  );
}

export default {
  group: 'Data',
  render: MeterDemo,
  icon: 'M3 18a10 10 0 1 1 18 0 M12 14l5-6 M10 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
} satisfies Example;
