import { Fragment, forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type LineChartItem = {
  time: number;
  label: string;
  value: number | null;
};

export type LineChartSeries = {
  label: string;
  items: readonly LineChartItem[];
};

type TargetRange = { label: string; lower: number; upper: number };

export type LineChartProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  timeLabel?: string;
  missingLabel?: string;
  target?: { label: string; value: number };
  targetRange?: TargetRange;
  zeroLine?: boolean;
  highlightLatest?: boolean;
  latestLabel?: string;
  highlightExtremes?: boolean;
  lowestLabel?: string;
  highestLabel?: string;
  min?: number;
  max?: number;
  formatValue?: (value: number) => string;
} & (
    | { items: readonly LineChartItem[]; series?: never }
    | { series: readonly LineChartSeries[]; items?: never }
  );

function position(value: number, start: number, end: number) {
  return start === end ? '50%' : `${((value - start) / (end - start)) * 100}%`;
}

function chartData(
  series: readonly LineChartSeries[],
  min: number,
  max: number,
  options: Pick<LineChartProps, 'highlightLatest' | 'highlightExtremes'>,
  targetValue?: number,
  targetRange?: TargetRange,
) {
  const times = new Map<number, string>();
  let lower = Number.isFinite(min) ? min : Infinity;
  let upper = Number.isFinite(max) ? max : -Infinity;
  if (targetValue !== undefined) {
    lower = Math.min(lower, targetValue);
    upper = Math.max(upper, targetValue);
  }
  if (targetRange) {
    lower = Math.min(lower, targetRange.lower);
    upper = Math.max(upper, targetRange.upper);
  }
  const lines = series.map(({ label, items }) => {
    const readings = new Map<number, number>();
    let latestTime = -Infinity;
    let lowest = Infinity;
    let highest = -Infinity;
    for (const item of items) {
      const { time, value } = item;
      if (!Number.isFinite(time)) continue;
      if (!times.has(time)) times.set(time, item.label);
      if (value === null || !Number.isFinite(value)) continue;
      lower = Math.min(lower, value);
      upper = Math.max(upper, value);
      readings.set(time, value);
      if (options.highlightExtremes) {
        lowest = Math.min(lowest, value);
        highest = Math.max(highest, value);
      }
      if (options.highlightLatest) latestTime = Math.max(latestTime, time);
    }
    return { label, readings, latestTime, lowest, highest };
  });
  const rows = [...times].sort(([a], [b]) => a - b);
  const points = rows.map(([time, label]) => ({
    time,
    label,
    x: position(time, rows[0][0], rows[rows.length - 1][0]),
  }));
  const targetY = targetValue === undefined ? undefined : position(targetValue, upper, lower);
  return { lines, points, lower, upper, targetY, targetRange };
}

type ChartData = ReturnType<typeof chartData>;
type ChartLine = ChartData['lines'][number];

function Marker({ index, x, y }: { index: number; x: string; y: string }) {
  if (index === 0) return <circle cx={x} cy={y} r="4" />;
  if (index === 1) return <rect x={x} y={y} width="8" height="8" transform="translate(-4 -4)" />;

  if (index >= 4) {
    return (
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central">
        {index + 1}
      </text>
    );
  }
  return (
    <svg x={x} y={y} width="1" height="1" overflow="visible">
      {index === 2 ? <path d="M0 -5 5 4H-5Z" /> : <path d="M0 -6 6 0 0 6 -6 0Z" />}
    </svg>
  );
}

type SeriesLineProps = Pick<ChartData, 'points' | 'lower' | 'upper'> & {
  line: ChartLine;
  index: number;
};

function SeriesLine({ line, points, index, lower, upper }: SeriesLineProps) {
  const coordinates = points.map(({ time, x }) => {
    const value = line.readings.get(time);
    return value === undefined ? null : { time, value, x, y: position(value, upper, lower) };
  });
  return (
    <g data-series={index + 1}>
      {coordinates.map((point, i) => {
        const previous = coordinates[i - 1];
        if (!previous || !point) return null;
        return <line key={point.time} x1={previous.x} y1={previous.y} x2={point.x} y2={point.y} />;
      })}
      {coordinates.map((point) => {
        if (!point) return null;
        const { time, value, x, y } = point;
        const lowest = value === line.lowest;
        const highest = value === line.highest;
        return (
          <Fragment key={time}>
            {time === line.latestTime && <circle data-latest="" cx={x} cy={y} r="9" />}
            <Marker index={index} x={x} y={y} />
            {(lowest || highest) && (
              <svg x={x} y={y} width="1" height="1" overflow="visible">
                {lowest && <path data-lowest="" d="M-5 12H5L0 18Z" />}
                {highest && <path data-highest="" d="M-5 -12H5L0 -18Z" />}
              </svg>
            )}
          </Fragment>
        );
      })}
    </g>
  );
}

function Plot({
  lines,
  points,
  lower,
  upper,
  targetY,
  targetRange,
  formatValue,
  zeroLine,
}: ChartData & {
  zeroLine?: boolean;
  formatValue: (value: number) => string;
}) {
  if (lines.every(({ readings }) => !readings.size)) return null;

  const zeroY = zeroLine && lower < 0 && upper > 0 ? position(0, upper, lower) : undefined;
  const fraction = upper / (upper - lower);
  const axis = zeroY ? { gridTemplateRows: `${fraction}fr auto ${1 - fraction}fr` } : undefined;

  return (
    <div aria-hidden="true">
      <div data-zero={zeroY && ''} style={axis}>
        <bdi>{formatValue(upper)}</bdi>
        {zeroY && <bdi>{formatValue(0)}</bdi>}
        {upper !== lower && <bdi>{formatValue(lower)}</bdi>}
      </div>
      <svg>
        <g>
          <line x2="100%" />
          {!zeroY && <line x2="100%" y1="50%" y2="50%" />}
          <line x2="100%" y1="100%" y2="100%" />
        </g>
        {targetRange && (
          <rect
            data-target-range=""
            width="100%"
            y={position(targetRange.upper, upper, lower)}
            height={position(targetRange.upper - targetRange.lower, 0, upper - lower)}
          />
        )}
        {zeroY && zeroY !== targetY && <line data-zero="" x2="100%" y1={zeroY} y2={zeroY} />}
        {targetY && <line data-target="" x2="100%" y1={targetY} y2={targetY} />}
        {lines.map((line, index) => (
          <SeriesLine
            key={line.label}
            line={line}
            points={points}
            index={index}
            lower={lower}
            upper={upper}
          />
        ))}
      </svg>
      <div>
        <bdi>{points[0].label}</bdi>
        {points.length > 1 && <bdi>{points[points.length - 1].label}</bdi>}
      </div>
    </div>
  );
}

type ReadingsProps = Pick<ChartData, 'lines' | 'points'> & {
  label: string;
  timeLabel: string;
  display: (line: ChartLine, time: number) => ReactNode;
};

function Comparison({ lines, points, label, timeLabel, display }: ReadingsProps) {
  return (
    <section aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">{timeLabel}</th>
            {lines.map(({ label }, index) => (
              <th scope="col" key={label}>
                <svg aria-hidden="true" width="36" height="14" data-series={index + 1}>
                  <line x2="100%" y1="50%" y2="50%" />
                  <Marker index={index} x="50%" y="50%" />
                </svg>
                <bdi>{label}</bdi>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {points.map(({ time, label }) => (
            <tr key={time}>
              <th scope="row">
                <bdi>{label}</bdi>
              </th>
              {lines.map((line) => (
                <td key={line.label}>{display(line, time)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export const LineChart = forwardRef<HTMLElement, LineChartProps>(function LineChart(
  {
    label,
    items,
    series,
    target,
    targetRange,
    zeroLine,
    highlightLatest,
    latestLabel = 'Latest',
    highlightExtremes,
    lowestLabel = 'Lowest',
    highestLabel = 'Highest',
    min = Infinity,
    max = -Infinity,
    formatValue = String,
    missingLabel = 'No data',
    timeLabel = 'Time',
    className,
    ...props
  },
  ref,
) {
  const validTarget = target && Number.isFinite(target.value) ? target : undefined;
  const range =
    targetRange &&
    Number.isFinite(targetRange.lower) &&
    Number.isFinite(targetRange.upper) &&
    targetRange.lower < targetRange.upper
      ? targetRange
      : undefined;
  const data = chartData(
    items ? [{ label, items }] : series,
    min,
    max,
    { highlightLatest, highlightExtremes },
    validTarget?.value,
    range,
  );
  if (!data.points.length) return null;
  function display({ readings, latestTime, lowest, highest }: ChartLine, time: number) {
    const value = readings.get(time);
    if (value === undefined) return <bdi>{missingLabel}</bdi>;
    const reading = <bdi>{formatValue(value)}</bdi>;
    if (value !== lowest && value !== highest && time !== latestTime) return reading;
    return (
      <>
        {value === lowest && <bdi data-lowest="">{lowestLabel}</bdi>}{' '}
        {value === highest && <bdi data-highest="">{highestLabel}</bdi>}{' '}
        {time === latestTime && <bdi data-latest="">{latestLabel}</bdi>} {reading}
      </>
    );
  }

  return (
    <figure {...props} className={classes('s2g-line-chart', className)} ref={ref}>
      <figcaption>{label}</figcaption>
      {validTarget && (
        <p>
          <svg aria-hidden="true" width="36" height="14">
            <line data-target="" x1="2" x2="34" y1="50%" y2="50%" />
          </svg>
          <span>
            <bdi>{validTarget.label}</bdi> <bdi>{formatValue(validTarget.value)}</bdi>
          </span>
        </p>
      )}
      {range && (
        <p>
          <svg aria-hidden="true" width="36" height="14">
            <rect data-target-range="" x="1" y="1" width="34" height="12" />
          </svg>
          <span>
            <bdi>{range.label}</bdi> <bdi>{formatValue(range.lower)}</bdi> –{' '}
            <bdi>{formatValue(range.upper)}</bdi>
          </span>
        </p>
      )}
      <Plot {...data} zeroLine={zeroLine} formatValue={formatValue} />
      {series ? (
        <Comparison {...data} label={label} timeLabel={timeLabel} display={display} />
      ) : (
        <dl>
          {data.points.map(({ time, label }) => (
            <div key={time}>
              <dt>
                <bdi>{label}</bdi>
              </dt>
              <dd>{display(data.lines[0], time)}</dd>
            </div>
          ))}
        </dl>
      )}
    </figure>
  );
});
