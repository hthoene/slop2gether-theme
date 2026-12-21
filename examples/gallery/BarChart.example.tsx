import { useState } from 'react';
import { BarChart, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';

const channels = [
  { id: 'search', label: 'Organic search', april: 840, may: 620 },
  { id: 'newsletter', label: 'Email newsletter', april: 560, may: 950 },
  { id: 'links', label: 'Partner referrals', april: 320, may: 460 },
  { id: 'social', label: 'Social media', april: 180, may: 0 },
];

function BarChartDemo() {
  const [month, setMonth] = useState('april');

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Month"
        items={[
          { value: 'april', label: 'April' },
          { value: 'may', label: 'May' },
        ]}
        value={month}
        onValueChange={setMonth}
      />
      <BarChart
        aria-label="Visits by source"
        items={channels.map(({ id, label, april, may }) => ({
          id,
          label,
          value: month === 'april' ? april : may,
        }))}
        max={1000}
        formatValue={(value) => `${value} visits`}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: BarChartDemo,
  icon: 'M3 3v18 M7 5h14v2H7z M7 11h8v2H7z M7 17h11v2H7z',
} satisfies Example;
