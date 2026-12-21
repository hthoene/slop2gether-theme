import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type BarChartItem = {
  id: string;
  label: string;
  value: number;
};

export type BarChartProps = Omit<ControlProps<'dl'>, 'children'> & {
  items: readonly BarChartItem[];
  min?: number;
  max?: number;
  formatValue?: (value: number) => string;
};

export const BarChart = forwardRef<HTMLDListElement, BarChartProps>(function BarChart(
  { items, min = 0, max = 0, formatValue = String, className, style, ...props },
  ref,
) {
  if (!items.length) return null;

  let lower = Math.min(0, min);
  let upper = Math.max(0, max);
  for (const { value } of items) {
    if (!Number.isFinite(value)) continue;
    lower = Math.min(lower, value);
    upper = Math.max(upper, value);
  }

  const scale: ControlProps<'dl'>['style'] = {
    ...style,
    '--s2g-bar-chart-min': lower,
    '--s2g-bar-chart-max': upper === lower ? 1 : upper,
  };

  return (
    <dl {...props} className={classes('s2g-bar-chart', className)} style={scale} ref={ref}>
      {items.map(({ id, label, value }) => {
        const valid = Number.isFinite(value);
        const row: ControlProps<'div'>['style'] = { '--s2g-bar-chart-value': valid ? value : 0 };
        return (
          <div key={id} style={row}>
            <dt>
              <bdi>{label}</bdi>
            </dt>
            <dd>
              <bdi>{valid ? formatValue(value) : '—'}</bdi>
            </dd>
          </div>
        );
      })}
    </dl>
  );
});
