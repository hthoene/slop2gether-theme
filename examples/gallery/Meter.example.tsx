import { useState } from 'react';
import { Button, Meter } from '@slop2gether/react';
import type { Example } from './gallery';

const capacity = 128;
const step = 16;

function MeterDemo() {
  const [used, setUsed] = useState(80);

  return (
    <div className="field-demo">
      <Meter
        label="Storage used"
        value={used}
        max={capacity}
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
    </div>
  );
}

export default {
  group: 'Data',
  render: MeterDemo,
  icon: 'M3 18a10 10 0 1 1 18 0 M12 14l5-6 M10 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
} satisfies Example;
