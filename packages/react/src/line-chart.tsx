import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type LineChartItem = {
  time: number;
  label: string;
  value: number | null;
};

export type LineChartProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  items: readonly LineChartItem[];
  missingLabel?: string;
  min?: number;
  max?: number;
  formatValue?: (value: number) => string;
};

function position(value: number, start: number, end: number) {
  return start === end ? '50%' : `${((value - start) / (end - start)) * 100}%`;
}

function series(items: readonly LineChartItem[], min: number, max: number) {
  const sorted = items.filter(({ time }) => Number.isFinite(time)).sort((a, b) => a.time - b.time);
  let lower = Number.isFinite(min) ? min : Infinity;
  let upper = Number.isFinite(max) ? max : -Infinity;
  for (const { value } of sorted) {
    if (value === null || !Number.isFinite(value)) continue;
    lower = Math.min(lower, value);
    upper = Math.max(upper, value);
  }

  const points = sorted.map(({ time, label, value }) => {
    const reading = value !== null && Number.isFinite(value) ? value : null;
    return {
      time,
      label,
      value: reading,
      x: position(time, sorted[0].time, sorted[sorted.length - 1].time),
      y: reading === null ? undefined : position(reading, upper, lower),
    };
  });
  return { points, lower, upper };
}

type PlotProps = ReturnType<typeof series> & { formatValue: (value: number) => string };

function Plot({ points, lower, upper, formatValue }: PlotProps) {
  if (points.every(({ value }) => value === null)) return null;

  return (
    <div aria-hidden="true">
      <div>
        <bdi>{formatValue(upper)}</bdi>
        {upper !== lower && <bdi>{formatValue(lower)}</bdi>}
      </div>
      <svg>
        <g>
          <line x2="100%" />
          <line x2="100%" y1="50%" y2="50%" />
          <line x2="100%" y1="100%" y2="100%" />
        </g>
        {points.map(({ time, x, y }, index) => {
          const previous = points[index - 1];
          if (!previous?.y || !y) return null;
          return <line key={time} x1={previous.x} y1={previous.y} x2={x} y2={y} />;
        })}
        {points.map(({ time, x, y }) => y && <circle key={time} cx={x} cy={y} r="4" />)}
      </svg>
      <div>
        <bdi>{points[0].label}</bdi>
        {points.length > 1 && <bdi>{points[points.length - 1].label}</bdi>}
      </div>
    </div>
  );
}

export const LineChart = forwardRef<HTMLElement, LineChartProps>(function LineChart(
  {
    label,
    items,
    min = Infinity,
    max = -Infinity,
    formatValue = String,
    missingLabel = 'No data',
    className,
    ...props
  },
  ref,
) {
  const data = series(items, min, max);
  if (!data.points.length) return null;

  return (
    <figure {...props} className={classes('s2g-line-chart', className)} ref={ref}>
      <figcaption>{label}</figcaption>
      <Plot {...data} formatValue={formatValue} />
      <dl>
        {data.points.map(({ time, label, value }) => (
          <div key={time}>
            <dt>
              <bdi>{label}</bdi>
            </dt>
            <dd>
              <bdi>{value === null ? missingLabel : formatValue(value)}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
});
