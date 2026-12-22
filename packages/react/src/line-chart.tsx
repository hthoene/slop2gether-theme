'use client';

import {
  Fragment,
  forwardRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { classes, type ControlProps } from './control.js';
import { useNumbers, useTexts } from './language.js';

export const lineChartTexts = {
  differenceLabel: (later: string, earlier: string) => `${later} minus ${earlier}`,
  targetDifferenceLabel: (target: string) => `vs ${target}`,
  belowRangeLabel: 'Below range',
  withinRangeLabel: 'Within range',
  aboveRangeLabel: 'Above range',
  latestLabel: 'Latest',
  lowestLabel: 'Lowest',
  highestLabel: 'Highest',
  missingLabel: 'No data',
  timeLabel: 'Time',
};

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
  interactive?: boolean;
  showDifference?: boolean;
  differenceLabel?: string;
  formatDifference?: (difference: number) => string;
  missingLabel?: string;
  target?: { label: string; value: number };
  showTargetDifference?: boolean;
  targetDifferenceLabel?: string;
  formatTargetDifference?: (difference: number) => string;
  targetRange?: TargetRange;
  showTargetRangeStatus?: boolean;
  belowRangeLabel?: string;
  withinRangeLabel?: string;
  aboveRangeLabel?: string;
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

type ChartOptions = Pick<
  LineChartProps,
  'highlightLatest' | 'highlightExtremes' | 'showDifference' | 'differenceLabel'
> & {
  formatDifference: (difference: number) => string;
  describeDifference: (later: string, earlier: string) => string;
  missingLabel: string;
};

function chartData(
  series: readonly LineChartSeries[],
  min: number,
  max: number,
  options: ChartOptions,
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
  const differenceLabel =
    options.showDifference && lines.length === 2
      ? (options.differenceLabel ?? options.describeDifference(lines[1].label, lines[0].label))
      : undefined;
  function differenceAt(time: number) {
    if (differenceLabel === undefined) return;
    const first = lines[0].readings.get(time);
    const second = lines[1].readings.get(time);
    const value = first === undefined || second === undefined ? NaN : second - first;
    return Number.isFinite(value) ? options.formatDifference(value) : options.missingLabel;
  }

  const rows = [...times].sort(([a], [b]) => a - b);
  const points = rows.map(([time, label]) => ({
    time,
    label,
    x: position(time, rows[0][0], rows[rows.length - 1][0]),
    difference: differenceAt(time),
  }));
  const targetY = targetValue === undefined ? undefined : position(targetValue, upper, lower);
  return { lines, points, lower, upper, targetY, targetRange, differenceLabel };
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

type Reading = {
  text: string;
  targetDifference?: { label: string; text: string };
  rangeStatus?: string;
};

function ReadingDetails({ targetDifference, rangeStatus }: Reading) {
  return (
    <>
      {targetDifference && (
        <span data-target-difference="">
          <bdi>{targetDifference.label}</bdi> <bdi>{targetDifference.text}</bdi>
        </span>
      )}
      {rangeStatus && (
        <span data-range-status="">
          <bdi>{rangeStatus}</bdi>
        </span>
      )}
    </>
  );
}

type CursorOptions = {
  interactive?: boolean;
  label: string;
  timeLabel: string;
  readingFor: (value: number | undefined) => Reading;
};

function nearestTime(event: PointerEvent<SVGSVGElement>, points: ChartData['points']) {
  const plot = event.currentTarget;
  const { left, right, width } = plot.getBoundingClientRect();
  const x =
    getComputedStyle(plot).direction === 'rtl' ? right - event.clientX : event.clientX - left;
  const start = points[0].time;
  const target = start + (width ? x / width : 0) * (points[points.length - 1].time - start);
  return points.reduce((a, b) => (Math.abs(a.time - target) <= Math.abs(b.time - target) ? a : b))
    .time;
}

function cursorIndex(event: KeyboardEvent<HTMLDivElement>, index: number, last: number) {
  const step = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
  const keys: Record<string, number> = {
    ArrowLeft: index - step,
    ArrowRight: index + step,
    ArrowDown: index - 1,
    ArrowUp: index + 1,
    Home: 0,
    End: last,
  };
  if (Object.hasOwn(keys, event.key)) return Math.max(0, Math.min(last, keys[event.key]));
}

function useTimeCursor({
  points,
  lines,
  differenceLabel,
  interactive,
  label,
  timeLabel,
  readingFor,
}: ChartData & CursorOptions) {
  const [time, setTime] = useState<number>();
  if (!interactive || lines.every(({ readings }) => !readings.size)) return;

  const last = points.length - 1;
  const found = points.findIndex((point) => point.time === time);
  const index = found < 0 ? last : found;
  const point = points[index];
  const values = lines.map(({ label, readings }) => ({
    label,
    ...readingFor(readings.get(point.time)),
  }));
  if (differenceLabel !== undefined && point.difference !== undefined) {
    values.push({ label: differenceLabel, text: point.difference });
  }

  const text = values.map(({ label, text, targetDifference, rangeStatus }) => {
    let reading = `${label} ${text}`;
    if (targetDifference) reading += ` ${targetDifference.label} ${targetDifference.text}`;
    return rangeStatus ? `${reading}, ${rangeStatus}` : reading;
  });
  return {
    point,
    values,
    onPointer(event: PointerEvent<SVGSVGElement>) {
      if (event.isPrimary) setTime(nearestTime(event, points));
    },
    slider: {
      role: 'slider',
      tabIndex: 0,
      'aria-label': `${label} – ${timeLabel}`,
      'aria-valuemin': 1,
      'aria-valuemax': points.length,
      'aria-valuenow': index + 1,
      'aria-valuetext': [point.label, ...text].join(', '),
      onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const next = cursorIndex(event, index, last);
        if (next === undefined) return;
        event.preventDefault();
        setTime(points[next].time);
      },
    },
  };
}

function LegendSample({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" width="36" height="14" data-series={index + 1}>
      <line x2="100%" y1="50%" y2="50%" />
      <Marker index={index} x="50%" y="50%" />
    </svg>
  );
}

type PlotProps = ChartData & {
  cursor: ReturnType<typeof useTimeCursor>;
  formatValue: (value: number) => string;
  zeroLine?: boolean;
};

function Plot(props: PlotProps) {
  const { lines, points, lower, upper, targetY, targetRange, formatValue, zeroLine, cursor } =
    props;
  if (lines.every(({ readings }) => !readings.size)) return null;

  const zeroY = zeroLine && lower < 0 && upper > 0 ? position(0, upper, lower) : undefined;
  const fraction = upper / (upper - lower);
  const axis = zeroY ? { gridTemplateRows: `${fraction}fr auto ${1 - fraction}fr` } : undefined;

  return (
    <>
      <div {...cursor?.slider}>
        <div aria-hidden="true" data-zero={zeroY && ''} style={axis}>
          <bdi>{formatValue(upper)}</bdi>
          {zeroY && <bdi>{formatValue(0)}</bdi>}
          {upper !== lower && <bdi>{formatValue(lower)}</bdi>}
        </div>
        <svg aria-hidden="true" onPointerDown={cursor?.onPointer} onPointerMove={cursor?.onPointer}>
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
          {cursor && <line data-cursor="" x1={cursor.point.x} x2={cursor.point.x} y2="100%" />}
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
        <div aria-hidden="true">
          <bdi>{points[0].label}</bdi>
          {points.length > 1 && <bdi>{points[points.length - 1].label}</bdi>}
        </div>
      </div>
      {cursor && (
        <p data-readings="">
          <bdi>{cursor.point.label}</bdi>
          {cursor.values.map((reading, index) => (
            <span key={index}>
              {index < lines.length && <LegendSample index={index} />}
              <bdi>{reading.label}</bdi>
              <strong>
                <bdi>{reading.text}</bdi>
              </strong>
              <ReadingDetails {...reading} />
            </span>
          ))}
        </p>
      )}
    </>
  );
}

type ReadingsProps = Pick<ChartData, 'lines' | 'points' | 'differenceLabel'> & {
  label: string;
  timeLabel: string;
  display: (line: ChartLine, time: number) => ReactNode;
  currentTime?: number;
};

function Comparison({
  lines,
  points,
  label,
  timeLabel,
  display,
  differenceLabel,
  currentTime,
}: ReadingsProps) {
  return (
    <section aria-label={label} tabIndex={0}>
      <table data-difference={differenceLabel !== undefined ? '' : undefined}>
        <thead>
          <tr>
            <th scope="col">{timeLabel}</th>
            {lines.map(({ label }, index) => (
              <th scope="col" key={label}>
                <LegendSample index={index} />
                <bdi>{label}</bdi>
              </th>
            ))}
            {differenceLabel !== undefined && (
              <th scope="col">
                <bdi>{differenceLabel}</bdi>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {points.map(({ time, label, difference }) => (
            <tr key={time} aria-current={time === currentTime || undefined}>
              <th scope="row">
                <bdi>{label}</bdi>
              </th>
              {lines.map((line) => (
                <td key={line.label}>{display(line, time)}</td>
              ))}
              {difference !== undefined && (
                <td>
                  <bdi>{difference}</bdi>
                </td>
              )}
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
    showTargetRangeStatus,
    belowRangeLabel,
    withinRangeLabel,
    aboveRangeLabel,
    zeroLine,
    highlightLatest,
    latestLabel,
    highlightExtremes,
    lowestLabel,
    highestLabel,
    min = Infinity,
    max = -Infinity,
    formatValue: format,
    missingLabel,
    timeLabel,
    interactive,
    showDifference,
    differenceLabel,
    formatDifference: ownDifference,
    showTargetDifference,
    targetDifferenceLabel,
    formatTargetDifference: ownTargetDifference,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('LineChart', lineChartTexts, {
    belowRangeLabel,
    withinRangeLabel,
    aboveRangeLabel,
    latestLabel,
    lowestLabel,
    highestLabel,
    missingLabel,
    timeLabel,
  });
  const { number, signed } = useNumbers();
  const formatValue = format ?? ((value: number) => number(value));
  const formatDifference = ownDifference ?? signed;
  const formatTargetDifference = ownTargetDifference ?? formatDifference;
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
    {
      highlightLatest,
      highlightExtremes,
      showDifference,
      differenceLabel,
      formatDifference,
      describeDifference: texts.differenceLabel,
      missingLabel: texts.missingLabel,
    },
    validTarget?.value,
    range,
  );
  const cursor = useTimeCursor({
    ...data,
    interactive,
    label,
    timeLabel: texts.timeLabel,
    readingFor,
  });
  if (!data.points.length) return null;
  function readingFor(value: number | undefined): Reading {
    if (value === undefined) return { text: texts.missingLabel };
    const reading: Reading = { text: formatValue(value) };
    if (showTargetRangeStatus && range) {
      if (value < range.lower) reading.rangeStatus = texts.belowRangeLabel;
      else if (value > range.upper) reading.rangeStatus = texts.aboveRangeLabel;
      else reading.rangeStatus = texts.withinRangeLabel;
    }
    if (showTargetDifference && validTarget) {
      const difference = value - validTarget.value;
      reading.targetDifference = {
        label: targetDifferenceLabel ?? texts.targetDifferenceLabel(validTarget.label),
        text: Number.isFinite(difference) ? formatTargetDifference(difference) : texts.missingLabel,
      };
    }
    return reading;
  }

  function display({ readings, latestTime, lowest, highest }: ChartLine, time: number) {
    const value = readings.get(time);
    const result = readingFor(value);
    const reading = (
      <>
        <bdi>{result.text}</bdi>
        <ReadingDetails {...result} />
      </>
    );
    if (value !== lowest && value !== highest && time !== latestTime) return reading;
    return (
      <>
        {value === lowest && <bdi data-lowest="">{texts.lowestLabel}</bdi>}{' '}
        {value === highest && <bdi data-highest="">{texts.highestLabel}</bdi>}{' '}
        {time === latestTime && <bdi data-latest="">{texts.latestLabel}</bdi>} {reading}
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
      <Plot {...data} cursor={cursor} zeroLine={zeroLine} formatValue={formatValue} />
      {series ? (
        <Comparison
          {...data}
          label={label}
          timeLabel={texts.timeLabel}
          display={display}
          currentTime={cursor?.point.time}
        />
      ) : (
        <dl>
          {data.points.map(({ time, label }) => (
            <div key={time} aria-current={time === cursor?.point.time || undefined}>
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
