import { useState } from 'react';
import { Switch, TimeRangeField } from '@slop2gether/react';
import type { Example } from './gallery';

function TimeRangeFieldDemo() {
  const [range, setRange] = useState({ start: '22:00', end: '02:00' });
  const [overnight, setOvernight] = useState(true);
  const [duration, setDuration] = useState(true);
  const [minimum, setMinimum] = useState(true);
  const [maximum, setMaximum] = useState(true);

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
        Minimum shift of 4 hours
        <Switch checked={minimum} onChange={(event) => setMinimum(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Maximum shift of 8 hours
        <Switch checked={maximum} onChange={(event) => setMaximum(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Show shift duration
        <Switch checked={duration} onChange={(event) => setDuration(event.currentTarget.checked)} />
      </label>
      <TimeRangeField
        legend="Support shift"
        hint="Choose start and end times in 15-minute steps. Avoid 22:30 and the 23:00–01:00 break."
        step={900}
        disabledTimes={['22:30', '23:00-01:00']}
        startName="from"
        endName="to"
        allowOvernight={overnight}
        duration={duration}
        minMinutes={minimum ? 240 : undefined}
        minMinutesError="Choose a shift of at least 4 hours."
        maxMinutes={maximum ? 480 : undefined}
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
