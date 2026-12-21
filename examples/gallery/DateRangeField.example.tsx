import { useState } from 'react';
import { Button, DateRangeField, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

function isWeekend(date: string) {
  return [0, 6].includes(new Date(date).getUTCDay());
}

function DateRangeFieldDemo() {
  const [range, setRange] = useState({ start: '2027-06-11', end: '2027-06-14' });
  const [weekdaysOnly, setWeekdaysOnly] = useState(true);

  return (
    <div className="field-demo">
      <DateRangeField
        legend="Reporting period through June 30, 2027"
        hint={
          weekdaysOnly
            ? 'Start and end on weekdays. The period can include weekends.'
            : 'Choose a period or edit either date.'
        }
        max="2027-06-30"
        isDateDisabled={weekdaysOnly ? isWeekend : undefined}
        presets={[
          { label: 'Fri–Mon', start: '2027-06-11', end: '2027-06-14' },
          { label: 'Sat–Mon', start: '2027-06-12', end: '2027-06-14' },
          { label: 'Mon–Sun', start: '2027-06-14', end: '2027-06-20' },
          { label: 'Full month', start: '2027-06-01', end: '2027-06-30' },
        ]}
        startName="from"
        endName="to"
        value={range}
        onValueChange={setRange}
      />
      <div className="row">
        <label className="row">
          Start and end on weekdays
          <Switch
            checked={weekdaysOnly}
            onChange={(event) => setWeekdaysOnly(event.currentTarget.checked)}
          />
        </label>
        <Button onClick={() => setRange({ start: range.end, end: range.start })}>Swap dates</Button>
      </div>
    </div>
  );
}

export default {
  group: 'Fields',
  render: DateRangeFieldDemo,
  icon: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 16h8 M8 14v4 M16 14v4',
} satisfies Example;
