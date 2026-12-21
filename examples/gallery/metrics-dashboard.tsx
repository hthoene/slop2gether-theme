import { useState } from 'react';
import {
  BarChart,
  Card,
  DataTable,
  Metric,
  type MetricProps,
  ResponsiveGrid,
  SegmentedControl,
  SettingRow,
  SortableHeader,
  type SortDirection,
  Stack,
  Switch,
} from '@slop2gether/react';

type Channel = { source: string; visits: number; orders: number };
type Period = { label: string; channels: Channel[] };

const count = new Intl.NumberFormat('en');
const signedCount = new Intl.NumberFormat('en', { signDisplay: 'exceptZero' });
const signedPoints = (change: number) => percentagePoints(change, true);
const percent = new Intl.NumberFormat('en', { style: 'percent', minimumFractionDigits: 1 });

function totals({ channels }: Period) {
  const visits = channels.reduce((sum, channel) => sum + channel.visits, 0);
  const orders = channels.reduce((sum, channel) => sum + channel.orders, 0);
  return { visits, orders, conversion: visits ? orders / visits : null };
}

function percentagePoints(change: number, signed = false) {
  if (change === 0) return '0 percentage points';
  const points = (Math.abs(change) * 100).toFixed(2);
  if (points === '0.00') {
    const direction = change > 0 ? 'Up' : 'Down';
    return `${signed ? direction + ' ' : ''}less than 0.01 percentage points`;
  }
  const amount = points === '1.00' ? '1 percentage point' : `${points} percentage points`;
  if (!signed) return amount;
  return `${change > 0 ? '+' : '-'}${amount}`;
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

const chartMetrics = [
  { id: 'visits', label: 'Visits', format: count.format },
  { id: 'orders', label: 'Orders', format: count.format },
  { id: 'conversion', label: 'Conversion', format: percent.format },
] as const;

const columns = [{ id: 'source', label: 'Source' }, ...chartMetrics] as const;

type Sort = { column: (typeof columns)[number]['id']; direction: SortDirection };
type ChannelRow = Channel & { conversion: number | null };

function channelRows(channels: Channel[], sort?: Sort): ChannelRow[] {
  const rows = channels.map((channel) => ({
    ...channel,
    conversion: channel.visits ? channel.orders / channel.visits : null,
  }));
  if (!sort) return rows;
  const { column, direction } = sort;
  const sign = direction === 'ascending' ? 1 : -1;
  return rows.sort((a, b) => {
    if (column === 'source') return sign * a.source.localeCompare(b.source, 'en');
    const left = a[column];
    const right = b[column];
    if (left === null) return right === null ? 0 : 1;
    if (right === null) return -1;
    return sign * (left - right);
  });
}

type ChannelChartProps = {
  label: string;
  previous?: Period;
  periods: Period[];
  rows: ChannelRow[];
};

function chartData(
  label: string,
  rows: ChannelRow[],
  metric: (typeof chartMetrics)[number]['id'],
  previous?: Period,
) {
  const items = rows.map((row) => ({ id: row.source, label: row.source, value: row[metric] }));
  if (!previous) return { items };

  const values = new Map(channelRows(previous.channels).map((row) => [row.source, row[metric]]));
  return {
    series: [
      {
        label: previous.label,
        items: items.map(({ id, label }) => ({ id, label, value: values.get(id) ?? null })),
      },
      { label, items },
    ],
  };
}

function ChannelChart({ label, previous, periods, rows }: ChannelChartProps) {
  const [selected, setSelected] = useState('orders');
  const [compare, setCompare] = useState(false);
  const metric = chartMetrics.find(({ id }) => id === selected);
  if (!metric) return null;

  const heading = `${metric.label} by source`;
  const baseline = compare ? previous : undefined;
  const months = baseline ? `${baseline.label} and ${label}` : label;
  const max = Math.max(
    0,
    ...periods.flatMap(({ channels }) => channelRows(channels).map((row) => row[metric.id] ?? 0)),
  );

  return (
    <Card heading={heading} headingAs="h3">
      <Stack>
        <SegmentedControl
          label="Chart metric"
          items={chartMetrics.map(({ id, label }) => ({ value: id, label }))}
          value={metric.id}
          onValueChange={setSelected}
        />
        <SettingRow
          label="Compare with previous month"
          description={previous ? undefined : 'No earlier month available.'}
        >
          <Switch
            disabled={!previous}
            checked={Boolean(baseline)}
            onChange={(event) => setCompare(event.currentTarget.checked)}
          />
        </SettingRow>
        <BarChart
          {...chartData(label, rows, metric.id, baseline)}
          aria-label={`${heading} · ${months}`}
          max={max}
          formatValue={metric.format}
          showDifference={Boolean(baseline)}
          formatDifference={metric.id === 'conversion' ? signedPoints : signedCount.format}
        />
      </Stack>
    </Card>
  );
}

type ChannelTableProps = {
  label: string;
  rows: ChannelRow[];
  sort?: Sort;
  onSort: (sort: Sort) => void;
};

function ChannelTable({ label, rows, sort, onSort }: ChannelTableProps) {
  return (
    <DataTable
      caption={`Store traffic · ${label}`}
      stickyRowHeaders
      style={{ minInlineSize: '27rem', '--s2g-table-inset': 'var(--s2g-space-2)' }}
    >
      <thead>
        <tr>
          {columns.map(({ id, label }) => (
            <SortableHeader
              key={id}
              data-numeric={id !== 'source' || undefined}
              direction={sort?.column === id ? sort.direction : undefined}
              onSortChange={(direction) => onSort({ column: id, direction })}
            >
              {label}
            </SortableHeader>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ source, visits, orders, conversion }) => (
          <tr key={source}>
            <th scope="row">{source}</th>
            <td data-numeric>{count.format(visits)}</td>
            <td data-numeric>{count.format(orders)}</td>
            <td data-numeric>{conversion === null ? '—' : percent.format(conversion)}</td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

export function MetricsDashboard({ periods }: { periods: Period[] }) {
  const [selected, setSelected] = useState(periods.at(-1)?.label);
  const [sort, setSort] = useState<Sort>();
  const index = Math.max(
    0,
    periods.findIndex(({ label }) => label === selected),
  );
  const period = periods[index];
  if (!period) return null;

  const previous = periods[index - 1];
  const rows = channelRows(period.channels, sort);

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
      <PeriodMetrics period={period} previous={previous} />
      <ResponsiveGrid style={{ '--s2g-grid-min-width': '27rem' }}>
        <ChannelChart label={period.label} previous={previous} periods={periods} rows={rows} />
        <ChannelTable label={period.label} rows={rows} sort={sort} onSort={setSort} />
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
