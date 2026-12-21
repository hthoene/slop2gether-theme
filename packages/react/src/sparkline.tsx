import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type SparklineProps = Omit<ControlProps<'span'>, 'children'> & {
  label: string;
  target?: { label: string; value: number };
  formatValue?: (value: number) => string;
  min?: number;
  max?: number;
  values: readonly (number | null)[];
};

function chartData(
  values: SparklineProps['values'],
  min: number,
  max: number,
  target: SparklineProps['target'],
) {
  const scale = values.filter((value): value is number => Number.isFinite(value));
  if (!scale.length) return null;

  const validTarget = target && Number.isFinite(target.value) ? target : undefined;
  if (validTarget) scale.push(validTarget.value);

  const lower = Math.min(Number.isFinite(min) ? min : Infinity, ...scale);
  const upper = Math.max(Number.isFinite(max) ? max : -Infinity, ...scale);
  const position = (value: number) =>
    upper === lower ? '50%' : `${((upper - value) / (upper - lower)) * 100}%`;
  const targetY = validTarget && position(validTarget.value);
  const points = values.map((value, index) => {
    if (value === null || !Number.isFinite(value)) return null;
    return {
      x: values.length === 1 ? '50%' : `${(index / (values.length - 1)) * 100}%`,
      y: position(value),
    };
  });

  return { points, validTarget, targetY };
}

export const Sparkline = forwardRef<HTMLSpanElement, SparklineProps>(function Sparkline(
  {
    label,
    values,
    target,
    formatValue = String,
    min = Infinity,
    max = -Infinity,
    className,
    ...props
  },
  ref,
) {
  const data = chartData(values, min, max, target);
  if (!data) return null;
  const { points, validTarget, targetY } = data;

  return (
    <span
      {...props}
      className={classes('s2g-sparkline', className)}
      ref={ref}
      role="img"
      aria-label={
        validTarget ? `${label} ${validTarget.label} ${formatValue(validTarget.value)}` : label
      }
    >
      <svg aria-hidden="true">
        {targetY && <line data-target="" x2="100%" y1={targetY} y2={targetY} />}
        {points.map((point, index) => {
          if (!point) return null;
          const previous = points[index - 1];
          if (previous) {
            return <line key={index} x1={previous.x} y1={previous.y} x2={point.x} y2={point.y} />;
          }
          if (!points[index + 1]) return <circle key={index} cx={point.x} cy={point.y} r="2.5" />;
          return null;
        })}
      </svg>
    </span>
  );
});
