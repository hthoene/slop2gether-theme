import { useState } from 'react';
import { Button, DateRangeField } from '@slop2gether/react';
import type { Example } from './gallery';

function DateRangeFieldDemo() {
  const [range, setRange] = useState({ start: '2027-06-12', end: '2027-06-18' });

  return (
    <div className="field-demo">
      <DateRangeField
        legend="Reporting period"
        hint="Type YYYY-MM-DD or choose a year, month and day in each calendar."
        startName="from"
        endName="to"
        value={range}
        onValueChange={setRange}
      />
      <div className="row">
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
