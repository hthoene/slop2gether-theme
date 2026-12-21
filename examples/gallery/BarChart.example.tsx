import { useState } from 'react';
import { BarChart, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';

const channels = [
  { id: 'search', label: 'Organic search', april: 840, may: 620 },
  { id: 'newsletter', label: 'Email newsletter', april: -320, may: 950 },
  { id: 'links', label: 'Partner referrals', april: 460, may: -180 },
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

function BarChartDemo() {
  const [month, setMonth] = useState('Compare');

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
      <BarChart
        aria-label="Monthly change in visits by source"
        {...(month === 'Compare' ? { series } : { items: series[month === 'April' ? 0 : 1].items })}
        min={-400}
        max={1000}
        formatValue={(value) => `${change.format(value)} visits`}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: BarChartDemo,
  icon: 'M3 3v18 M7 5h14v2H7z M7 11h8v2H7z M7 17h11v2H7z',
} satisfies Example;
