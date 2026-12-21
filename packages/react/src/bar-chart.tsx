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
  targetRange?: TargetRange;
  zeroLine?: boolean;
  missingLabel?: string;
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

  series.forEach(({ items }, index) => {
    for (const { id, label, value } of items) {
      const category = categories.get(id) ?? { label, values: [] };
      categories.set(id, category);
      if (value === null || !Number.isFinite(value)) continue;
      category.values[index] = value;
      lower = Math.min(lower, value);
      upper = Math.max(upper, value);
    }
  });
  return { categories, lower, upper };
}

function barProps(value: number | undefined) {
  if (value === undefined) return { 'data-missing': true };
  const style: ControlProps<'div'>['style'] = { '--s2g-bar-chart-value': value };
  return { style };
}

export const BarChart = forwardRef<HTMLDListElement, BarChartProps>(function BarChart(
  {
    items,
    series,
    target,
    targetRange,
    zeroLine,
    min = 0,
    max = 0,
    formatValue = String,
    missingLabel = 'No data',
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
  const { categories, lower, upper } = chartData(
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
  const reading = (value?: number) => (
    <bdi>
      {value === undefined ? missingLabel : formatValue(value)}
      {showZero && value !== undefined && <span data-zero="" />}
    </bdi>
  );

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
                {reading(values[index])}
              </dd>
            ))
          ) : (
            <dd>{reading(values[0])}</dd>
          )}
        </div>
      ))}
    </dl>
  );
});
