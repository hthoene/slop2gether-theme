import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type SparklineProps = Omit<ControlProps<'span'>, 'children'> & {
  label: string;
  min?: number;
  max?: number;
  values: readonly (number | null)[];
};

export const Sparkline = forwardRef<HTMLSpanElement, SparklineProps>(function Sparkline(
  { label, values, min = Infinity, max = -Infinity, className, ...props },
  ref,
) {
  const readings = values.filter((value): value is number => Number.isFinite(value));
  if (!readings.length) return null;

  const lower = Math.min(Number.isFinite(min) ? min : Infinity, ...readings);
  const upper = Math.max(Number.isFinite(max) ? max : -Infinity, ...readings);
  const points = values.map((value, index) => {
    if (value === null || !Number.isFinite(value)) return null;
    return {
      x: values.length === 1 ? '50%' : `${(index / (values.length - 1)) * 100}%`,
      y: upper === lower ? '50%' : `${((upper - value) / (upper - lower)) * 100}%`,
    };
  });

  return (
    <span
      {...props}
      className={classes('s2g-sparkline', className)}
      ref={ref}
      role="img"
      aria-label={label}
    >
      <svg aria-hidden="true">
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
