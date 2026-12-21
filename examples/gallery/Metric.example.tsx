import { useState } from 'react';
import { FormattedNumber, Metric, Switch, type MetricProps } from '@slop2gether/react';
import type { Example } from './gallery';

const metrics: MetricProps[] = [
  {
    label: 'Newsletter subscribers',
    value: <FormattedNumber value={12840} locale="en-US" />,
    comparison: { direction: 'up', text: 'Up 840 since last month' },
  },
  {
    label: 'Unsubscribes',
    value: 0,
    comparison: { direction: 'down', text: 'Down 12 from last month' },
  },
  {
    label: 'Spam reports',
    value: '0',
    comparison: { direction: 'unchanged', text: 'Same as last month' },
  },
  {
    label: 'Open rate',
    value: null,
    missingLabel: 'Not tracked',
  },
  {
    label: 'Click rate',
    value: '',
    missingLabel: 'No report yet',
    comparison: { direction: 'up', text: 'Up 2 percentage points since last month' },
  },
  {
    label: 'Issues sent',
    value: 4,
    comparison: { direction: 'unchanged', text: 'Same as last month' },
  },
];

function MetricDemo() {
  const [compare, setCompare] = useState(true);

  return (
    <div className="field-demo">
      <label className="row">
        Compare months
        <Switch checked={compare} onChange={(event) => setCompare(event.currentTarget.checked)} />
      </label>
      <div
        className="field-demo"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))' }}
      >
        {metrics.map(({ comparison, ...metric }) => (
          <Metric key={metric.label} {...metric} comparison={compare ? comparison : undefined} />
        ))}
      </div>
    </div>
  );
}

export default {
  group: 'Data',
  render: MetricDemo,
  icon: 'M3 19h18 M5 15v-4 M12 15V5 M19 15V8',
} satisfies Example;
