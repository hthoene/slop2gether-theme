import { useState } from 'react';
import { Button, Meter, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const capacity = 128;
const step = 8;

function MeterDemo() {
  const [showThreshold, setShowThreshold] = useState(true);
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
        <label className="row">
          Show threshold
          <Switch
            checked={showThreshold}
            onChange={(event) => setShowThreshold(event.currentTarget.checked)}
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
      </div>
    </div>
  );
}

export default {
  group: 'Data',
  render: MeterDemo,
  icon: 'M3 18a10 10 0 1 1 18 0 M12 14l5-6 M10 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
} satisfies Example;
