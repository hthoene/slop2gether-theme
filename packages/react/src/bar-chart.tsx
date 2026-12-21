import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type BarChartItem = {
  id: string;
  label: string;
  value: number | null;
};

export type BarChartSeries = {
  label: string;
  items: readonly BarChartItem[];
};

type TargetRange = { label: string; lower: number; upper: number };

export type BarChartProps = Omit<ControlProps<'dl'>, 'children'> & {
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
  showDifference?: boolean;
  differenceLabel?: string;
  formatDifference?: (difference: number) => string;
  missingLabel?: string;
  highlightExtremes?: boolean;
  lowestLabel?: string;
  highestLabel?: string;
  min?: number;
  max?: number;
  formatValue?: (value: number) => string;
} & (
    | { items: readonly BarChartItem[]; series?: never }
    | { series: readonly BarChartSeries[]; items?: never }
  );

function chartData(
  series: readonly BarChartSeries[],
  min: number,
  max: number,
  target = 0,
  range?: TargetRange,
) {
  const categories = new Map<string, { label: string; values: (number | undefined)[] }>();
  let lower = Math.min(range?.lower ?? 0, 0, target, Number.isFinite(min) ? min : 0);
  let upper = Math.max(range?.upper ?? 0, 0, target, Number.isFinite(max) ? max : 0);

  const extremes = series.map(({ items }, index) => {
    let lowest = Infinity;
    let highest = -Infinity;
    for (const { id, label, value } of items) {
      const category = categories.get(id) ?? { label, values: [] };
      categories.set(id, category);
      if (value === null || !Number.isFinite(value)) continue;
      category.values[index] = value;
      lowest = Math.min(lowest, value);
      highest = Math.max(highest, value);
    }
    lower = Math.min(lower, lowest);
    upper = Math.max(upper, highest);
    return { lowest, highest };
  });
  return { categories, lower, upper, extremes };
}

function barProps(value: number | undefined) {
  if (value === undefined) return { 'data-missing': true };
  const style: ControlProps<'div'>['style'] = { '--s2g-bar-chart-value': value };
  return { style };
}

function signedDifference(value: number) {
  return value > 0 ? `+${value}` : String(value);
}

export const BarChart = forwardRef<HTMLDListElement, BarChartProps>(function BarChart(
  {
    items,
    series,
    target,
    targetRange,
    showTargetRangeStatus,
    belowRangeLabel = 'Below range',
    withinRangeLabel = 'Within range',
    aboveRangeLabel = 'Above range',
    zeroLine,
    showDifference,
    differenceLabel,
    formatDifference = signedDifference,
    showTargetDifference,
    targetDifferenceLabel,
    formatTargetDifference = formatDifference,
    min = 0,
    max = 0,
    formatValue = String,
    missingLabel = 'No data',
    highlightExtremes,
    lowestLabel = 'Lowest',
    highestLabel = 'Highest',
    className,
    style,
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
  const { categories, lower, upper, extremes } = chartData(
    items ? [{ label: '', items }] : series,
    min,
    max,
    validTarget?.value,
    range,
  );
  if (!categories.size) return null;

  const scale: ControlProps<'dl'>['style'] = {
    ...style,
    '--s2g-bar-chart-min': lower,
    '--s2g-bar-chart-max': upper === lower ? 1 : upper,
  };
  if (validTarget) scale['--s2g-bar-chart-target-value'] = validTarget.value;
  if (range) {
    scale['--s2g-bar-chart-target-lower'] = range.lower;
    scale['--s2g-bar-chart-target-upper'] = range.upper;
  }

  const showZero = zeroLine && lower < 0 && upper > 0 && validTarget?.value !== 0;

  function difference([first, second]: (number | undefined)[]) {
    if (!showDifference || series?.length !== 2) return null;
    const value = first === undefined || second === undefined ? NaN : second - first;
    return (
      <dd data-difference="">
        <bdi>{differenceLabel ?? `${series[1].label} minus ${series[0].label}`}</bdi>
        <bdi>{Number.isFinite(value) ? formatDifference(value) : missingLabel}</bdi>
      </dd>
    );
  }

  function targetDifference(value: number) {
    if (!showTargetDifference || !validTarget) return null;
    const delta = value - validTarget.value;
    return (
      <span data-target-difference="">
        <bdi>{targetDifferenceLabel ?? `vs ${validTarget.label}`}</bdi>{' '}
        <bdi>{Number.isFinite(delta) ? formatTargetDifference(delta) : missingLabel}</bdi>
      </span>
    );
  }

  function targetRangeStatus(value: number) {
    if (!showTargetRangeStatus || !range) return null;
    const label =
      value < range.lower
        ? belowRangeLabel
        : value > range.upper
          ? aboveRangeLabel
          : withinRangeLabel;
    return (
      <span data-target-range-status="">
        <bdi>{label}</bdi>
      </span>
    );
  }

  function reading(value: number | undefined, index = 0) {
    if (value === undefined) return <bdi>{missingLabel}</bdi>;
    const { lowest, highest } = extremes[index];
    const marked = highlightExtremes && (value === lowest || value === highest);
    return (
      <bdi>
        {marked ? (
          <>
            {value === lowest && <bdi data-lowest="">{lowestLabel}</bdi>}{' '}
            {value === highest && <bdi data-highest="">{highestLabel}</bdi>}{' '}
            <bdi>{formatValue(value)}</bdi>
          </>
        ) : (
          formatValue(value)
        )}
        {targetDifference(value)}
        {targetRangeStatus(value)}
        {showZero && <span data-zero="" />}
      </bdi>
    );
  }

  return (
    <dl
      {...props}
      className={classes('s2g-bar-chart', className)}
      data-grouped={series ? true : undefined}
      style={scale}
      ref={ref}
    >
      {validTarget && (
        <div data-target="">
          <dt>
            <bdi>{validTarget.label}</bdi>
          </dt>
          <dd>
            <bdi>{formatValue(validTarget.value)}</bdi>
          </dd>
        </div>
      )}
      {range && (
        <div data-target-range="">
          <dt>
            <bdi>{range.label}</bdi>
          </dt>
          <dd>
            <bdi>{formatValue(range.lower)}</bdi> – <bdi>{formatValue(range.upper)}</bdi>
          </dd>
        </div>
      )}
      {[...categories].map(([id, { label, values }]) => (
        <div key={id} {...(series ? {} : barProps(values[0]))}>
          <dt>
            <bdi>{label}</bdi>
          </dt>
          {series ? (
            series.map((entry, index) => (
              <dd key={entry.label} data-series={index + 1} {...barProps(values[index])}>
                <bdi>{entry.label}</bdi>
                {reading(values[index], index)}
              </dd>
            ))
          ) : (
            <dd>{reading(values[0])}</dd>
          )}
          {difference(values)}
        </div>
      ))}
    </dl>
  );
});
