import { useState } from 'react';
import {
  BarChart,
  Card,
  DataTable,
  Metric,
  type MetricProps,
  ResponsiveGrid,
  SegmentedControl,
  Stack,
} from '@slop2gether/react';

type Channel = { source: string; visits: number; orders: number };
type Period = { label: string; channels: Channel[] };

const count = new Intl.NumberFormat('en');
const percent = new Intl.NumberFormat('en', { style: 'percent', minimumFractionDigits: 1 });

function totals({ channels }: Period) {
  const visits = channels.reduce((sum, channel) => sum + channel.visits, 0);
  const orders = channels.reduce((sum, channel) => sum + channel.orders, 0);
  return { visits, orders, conversion: visits ? orders / visits : null };
}

function percentagePoints(change: number) {
  const points = (change * 100).toFixed(2);
  if (points === '0.00') return 'less than 0.01 percentage points';
  return points === '1.00' ? '1 percentage point' : `${points} percentage points`;
}

function PeriodMetrics({ period, previous }: { period: Period; previous?: Period }) {
  const current = totals(period);
  const baseline = previous && totals(previous);

  function comparison(key: keyof typeof current): MetricProps['comparison'] {
    if (!previous || !baseline) return;
    const value = current[key];
    const prior = baseline[key];
    if (value === null || prior === null) return;
    if (value === prior) return { direction: 'unchanged', text: `Same as ${previous.label}` };

    const up = value > prior;
    const change = Math.abs(value - prior);
    const amount = key === 'conversion' ? percentagePoints(change) : count.format(change);
    return {
      direction: up ? 'up' : 'down',
      text: `${up ? 'Up' : 'Down'} ${amount} from ${previous.label}`,
    };
  }

  return (
    <ResponsiveGrid
      aria-live="polite"
      aria-atomic="true"
      style={{ '--s2g-grid-min-width': '12rem', gridAutoRows: 'minmax(4.5lh, auto)' }}
    >
      <Metric
        label="Visits"
        value={count.format(current.visits)}
        comparison={comparison('visits')}
      />
      <Metric
        label="Orders"
        value={count.format(current.orders)}
        comparison={comparison('orders')}
      />
      <Metric
        label="Conversion"
        value={current.conversion === null ? null : percent.format(current.conversion)}
        missingLabel="—"
        comparison={comparison('conversion')}
      />
    </ResponsiveGrid>
  );
}

function ChannelTable({ label, channels }: Period) {
  return (
    <DataTable
      caption={`Store traffic · ${label}`}
      stickyRowHeaders
      style={{ minInlineSize: '27rem' }}
    >
      <thead>
        <tr>
          <th scope="col">Source</th>
          <th scope="col" data-numeric>
            Visits
          </th>
          <th scope="col" data-numeric>
            Orders
          </th>
          <th scope="col" data-numeric>
            Conversion
          </th>
        </tr>
      </thead>
      <tbody>
        {channels.map(({ source, visits, orders }) => (
          <tr key={source}>
            <th scope="row">{source}</th>
            <td data-numeric>{count.format(visits)}</td>
            <td data-numeric>{count.format(orders)}</td>
            <td data-numeric>{visits ? percent.format(orders / visits) : '—'}</td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

export function MetricsDashboard({ periods }: { periods: Period[] }) {
  const [selected, setSelected] = useState(periods.at(-1)?.label);
  const index = Math.max(
    0,
    periods.findIndex(({ label }) => label === selected),
  );
  const period = periods[index];
  if (!period) return null;

  const maxOrders = Math.max(
    0,
    ...periods.flatMap(({ channels }) => channels.map((channel) => channel.orders)),
  );

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <strong>Online store</strong>
        <SegmentedControl
          label="Reporting period"
          items={periods.map(({ label }) => ({ label, value: label }))}
          value={period.label}
          onValueChange={setSelected}
        />
      </Stack>
      <PeriodMetrics period={period} previous={periods[index - 1]} />
      <ResponsiveGrid style={{ '--s2g-grid-min-width': '27rem' }}>
        <Card heading="Orders by source" headingAs="h3">
          <BarChart
            aria-label={`Orders by source · ${period.label}`}
            max={maxOrders}
            formatValue={count.format}
            items={period.channels.map(({ source, orders }) => ({
              id: source,
              label: source,
              value: orders,
            }))}
          />
        </Card>
        <ChannelTable {...period} />
      </ResponsiveGrid>
    </Stack>
  );
}

const months = [
  {
    label: 'April',
    channels: [
      { source: 'Search', visits: 5120, orders: 196 },
      { source: 'Email', visits: 2800, orders: 154 },
      { source: 'Direct', visits: 3150, orders: 108 },
      { source: 'Social', visits: 1640, orders: 42 },
    ],
  },
  {
    label: 'May',
    channels: [
      { source: 'Search', visits: 4820, orders: 174 },
      { source: 'Email', visits: 3960, orders: 248 },
      { source: 'Direct', visits: 3410, orders: 132 },
      { source: 'Social', visits: 2310, orders: 68 },
    ],
  },
  {
    label: 'June',
    channels: [
      { source: 'Search', visits: 6200, orders: 286 },
      { source: 'Email', visits: 3210, orders: 182 },
      { source: 'Direct', visits: 3720, orders: 158 },
      { source: 'Social', visits: 3580, orders: 127 },
    ],
  },
];

export function MetricsDashboardDemo() {
  return <MetricsDashboard periods={months} />;
}
