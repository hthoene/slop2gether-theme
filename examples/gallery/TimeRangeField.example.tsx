import { useState } from 'react';
import { Switch, TimeRangeField } from '@slop2gether/react';
import type { Example } from './gallery';

function TimeRangeFieldDemo() {
  const [range, setRange] = useState({ start: '22:00', end: '06:00' });
  const [overnight, setOvernight] = useState(true);
  const [limited, setLimited] = useState(true);

  return (
    <div className="field-demo">
      <label className="row">
        Allow overnight shifts
        <Switch
          checked={overnight}
          onChange={(event) => setOvernight(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Limit shifts to 8 hours
        <Switch checked={limited} onChange={(event) => setLimited(event.currentTarget.checked)} />
      </label>
      <TimeRangeField
        legend="Support shift"
        hint="Choose start and end times in 15-minute steps. Avoid 22:30 and the 23:00–01:00 break."
        step={900}
        disabledTimes={['22:30', '23:00-01:00']}
        startName="from"
        endName="to"
        allowOvernight={overnight}
        maxMinutes={limited ? 480 : undefined}
        maxMinutesError="Choose a shift of 8 hours or less."
        value={range}
        onValueChange={setRange}
      />
    </div>
  );
}

export default {
  group: 'Fields',
  render: TimeRangeFieldDemo,
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2 M3 3h4 M17 3h4',
} satisfies Example;
