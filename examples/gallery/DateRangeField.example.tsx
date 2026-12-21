import { useState } from 'react';
import { Button, DateRangeField } from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import type { Example } from './gallery';

function DateRangeFieldDemo() {
  const now = new Date();
  const today = localCalendarDate(now);
  function lastDays(days: number) {
    const start = new Date(now);
    start.setDate(start.getDate() - days + 1);
    return { start: localCalendarDate(start), end: today };
  }
  const [range, setRange] = useState(() => lastDays(7));

  return (
    <div className="field-demo">
      <DateRangeField
        legend="Reporting period"
        hint="Choose a period or edit either date. Reports are available through today."
        max={today}
        presets={[
          { label: 'Today', ...lastDays(1) },
          { label: 'Last 7 days', ...lastDays(7) },
          { label: 'Last 30 days', ...lastDays(30) },
        ]}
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
