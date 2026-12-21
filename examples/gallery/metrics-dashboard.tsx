import { useState } from 'react';
import {
  BarChart,
  Button,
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
  Typography,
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
  { id: 'visits', label: 'Visits', format: count.format, formatChange: signedCount.format },
  { id: 'orders', label: 'Orders', format: count.format, formatChange: signedCount.format },
  { id: 'conversion', label: 'Conversion', format: percent.format, formatChange: signedPoints },
] as const;

const columns = [{ id: 'source', label: 'Source' }, ...chartMetrics] as const;

type ChartMetric = (typeof chartMetrics)[number];
type Sort = { column: (typeof columns)[number]['id'] | 'change'; direction: SortDirection };
type ChannelRow = Channel & {
  conversion: number | null;
  prior: number | null;
  change: number | null;
};

function withConversion(channel: Channel) {
  return { ...channel, conversion: channel.visits ? channel.orders / channel.visits : null };
}

function channelRows(
  channels: Channel[],
  metric: ChartMetric['id'],
  baseline?: Period,
  sort?: Sort,
): ChannelRow[] {
  const values = new Map(
    baseline?.channels.map((channel) => [channel.source, withConversion(channel)[metric]]),
  );
  const rows = channels.map((channel) => {
    const row = withConversion(channel);
    const current = row[metric];
    const prior = values.get(row.source) ?? null;
    const change = current === null || prior === null ? null : current - prior;
    return { ...row, prior, change };
  });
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

function chartProps(
  periods: Period[],
  label: string,
  rows: ChannelRow[],
  metric: ChartMetric,
  baseline?: Period,
) {
  const months = baseline ? `${baseline.label} and ${label}` : label;
  const props = {
    'aria-label': `${metric.label} by source · ${months}`,
    max: Math.max(
      0,
      ...periods.flatMap(({ channels }) =>
        channels.map((channel) => withConversion(channel)[metric.id] ?? 0),
      ),
    ),
    formatValue: metric.format,
  };
  const items = rows.map((row) => ({ id: row.source, label: row.source, value: row[metric.id] }));
  if (!baseline) return { ...props, items };

  return {
    ...props,
    showDifference: true,
    formatDifference: metric.formatChange,
    series: [
      {
        label: baseline.label,
        items: rows.map(({ source, prior }) => ({ id: source, label: source, value: prior })),
      },
      { label, items },
    ],
  };
}

type ChannelBreakdownProps = { period: Period; previous?: Period; periods: Period[] };

function ChannelBreakdown({ period, previous, periods }: ChannelBreakdownProps) {
  const [selectedMetric, setMetric] = useState('orders');
  const [compare, setCompare] = useState(false);
  const [selectedSort, setSort] = useState<Sort>();
  const metric = chartMetrics.find(({ id }) => id === selectedMetric);
  if (!metric) return null;

  const baseline = compare ? previous : undefined;
  const sort = !baseline && selectedSort?.column === 'change' ? undefined : selectedSort;
  const rows = channelRows(period.channels, metric.id, baseline, sort);

  return (
    <ResponsiveGrid style={{ '--s2g-grid-min-width': '27rem' }}>
      <Card heading={`${metric.label} by source`} headingAs="h3">
        <Stack>
          <SegmentedControl
            label="Chart metric"
            items={chartMetrics.map(({ id, label }) => ({ value: id, label }))}
            value={metric.id}
            onValueChange={setMetric}
          />
          <SettingRow
            label={previous ? `Compare sources with ${previous.label}` : 'Compare sources'}
            description={previous ? undefined : 'No earlier month available.'}
          >
            <Switch
              disabled={!previous}
              checked={Boolean(baseline)}
              onChange={(event) => setCompare(event.currentTarget.checked)}
            />
          </SettingRow>
          <BarChart {...chartProps(periods, period.label, rows, metric, baseline)} />
        </Stack>
      </Card>
      <ChannelTable
        label={baseline ? `${period.label} · Change from ${baseline.label}` : period.label}
        rows={rows}
        comparison={baseline && metric}
        sort={sort}
        onSort={setSort}
      />
    </ResponsiveGrid>
  );
}

type ChannelTableProps = {
  label: string;
  rows: ChannelRow[];
  comparison?: ChartMetric;
  sort?: Sort;
  onSort: (sort: Sort) => void;
};

function ChannelTable({ label, rows, comparison, sort, onSort }: ChannelTableProps) {
  const sourceWidth = comparison ? { inlineSize: 'min(45cqi, 6rem)', minInlineSize: 0 } : undefined;
  const headers = comparison
    ? [...columns, { id: 'change' as const, label: `${comparison.label} change` }]
    : columns;
  return (
    <DataTable
      caption={`Store traffic · ${label}`}
      stickyRowHeaders
      style={{
        minInlineSize: '27rem',
        '--s2g-table-inset': 'var(--s2g-space-2)',
      }}
    >
      <thead>
        <tr>
          {headers.map(({ id, label }) => (
            <SortableHeader
              key={id}
              style={id === 'source' ? sourceWidth : undefined}
              data-numeric={id !== 'source' || undefined}
              direction={sort?.column === id ? sort.direction : undefined}
              onSortChange={(direction) => onSort({ column: id, direction })}
            >
              <span style={{ overflowWrap: 'normal' }}>{label}</span>
            </SortableHeader>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ source, visits, orders, conversion, change }) => (
          <tr key={source}>
            <th scope="row" style={sourceWidth}>
              {source}
            </th>
            <td data-numeric>{count.format(visits)}</td>
            <td data-numeric>{count.format(orders)}</td>
            <td data-numeric>{conversion === null ? '—' : percent.format(conversion)}</td>
            {comparison && (
              <td data-numeric style={{ whiteSpace: 'normal' }}>
                {change === null ? '—' : comparison.formatChange(change)}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

type SourceFilterProps = {
  sources: string[];
  selected: string[];
  onChange: (sources: string[]) => void;
};

function SourceFilter({ sources, selected, onChange }: SourceFilterProps) {
  function toggle(source: string) {
    const next = selected.includes(source)
      ? selected.filter((item) => item !== source)
      : [...selected, source];
    onChange(next.length === sources.length ? [] : next);
  }

  return (
    <Stack direction="row" gap="small" role="group" aria-label="Traffic sources">
      <Button
        aria-pressed={!selected.length}
        variant={selected.length ? 'secondary' : 'primary'}
        onClick={() => onChange([])}
      >
        All sources
      </Button>
      {sources.map((source) => (
        <Button
          key={source}
          aria-pressed={selected.includes(source)}
          variant={selected.includes(source) ? 'primary' : 'secondary'}
          onClick={() => toggle(source)}
        >
          {source}
        </Button>
      ))}
    </Stack>
  );
}

export function MetricsDashboard({ periods: allPeriods }: { periods: Period[] }) {
  const [selected, setSelected] = useState(allPeriods.at(-1)?.label);
  const [comparison, setComparison] = useState<string>();
  const [selectedSources, setSources] = useState<string[]>([]);
  const sources = [
    ...new Set(allPeriods.flatMap(({ channels }) => channels.map(({ source }) => source))),
  ];
  const periods = selectedSources.length
    ? allPeriods.map(({ label, channels }) => ({
        label,
        channels: channels.filter(({ source }) => selectedSources.includes(source)),
      }))
    : allPeriods;
  const index = Math.max(
    0,
    periods.findIndex(({ label }) => label === selected),
  );
  const period = periods[index];
  if (!period) return null;

  const comparisonIndex = periods.findIndex(({ label }) => label === comparison);
  const previous =
    comparisonIndex >= 0 && comparisonIndex < index ? periods[comparisonIndex] : periods[index - 1];
  const options = periods.map(({ label }) => ({ label, value: label }));

  function selectPeriod(value: string) {
    setSelected(value);
    const nextIndex = periods.findIndex(({ label }) => label === value);
    if (comparisonIndex >= nextIndex) setComparison(undefined);
  }

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <Typography as="h3" variant="heading">
          Online store
        </Typography>
        <Stack direction="row" gap="small">
          <span>Reporting month</span>
          <SegmentedControl
            label="Reporting month"
            items={options}
            value={period.label}
            onValueChange={selectPeriod}
          />
        </Stack>
        {periods.length > 1 && (
          <Stack direction="row" gap="small">
            <span>Compare with</span>
            <SegmentedControl
              label="Compare with earlier month"
              items={options.slice(0, -1).map((month, i) => ({ ...month, disabled: i >= index }))}
              value={previous?.label ?? ''}
              onValueChange={setComparison}
            />
          </Stack>
        )}
      </Stack>
      <SourceFilter sources={sources} selected={selectedSources} onChange={setSources} />
      <PeriodMetrics period={period} previous={previous} />
      <ChannelBreakdown period={period} previous={previous} periods={periods} />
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
