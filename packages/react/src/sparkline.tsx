import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type SparklineProps = Omit<ControlProps<'span'>, 'children'> & {
  label: string;
  target?: { label: string; value: number };
  targetRange?: { label: string; lower: number; upper: number };
  zeroLine?: boolean;
  highlightLatest?: boolean;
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
  targetRange: SparklineProps['targetRange'],
) {
  const scale = values.filter((value): value is number => Number.isFinite(value));
  if (!scale.length) return null;

  const validTarget = target && Number.isFinite(target.value) ? target : undefined;
  if (validTarget) scale.push(validTarget.value);
  const range =
    targetRange &&
    Number.isFinite(targetRange.lower) &&
    Number.isFinite(targetRange.upper) &&
    targetRange.lower < targetRange.upper
      ? targetRange
      : undefined;
  if (range) scale.push(range.lower, range.upper);

  const lower = Math.min(Number.isFinite(min) ? min : Infinity, ...scale);
  const upper = Math.max(Number.isFinite(max) ? max : -Infinity, ...scale);
  const position = (value: number) =>
    upper === lower ? '50%' : `${((upper - value) / (upper - lower)) * 100}%`;
  const targetY = validTarget && position(validTarget.value);
  const zeroY = lower < 0 && upper > 0 && validTarget?.value !== 0 ? position(0) : undefined;
  let latestIndex = -1;
  const points = values.map((value, index) => {
    if (value === null || !Number.isFinite(value)) return null;
    latestIndex = index;
    return {
      x: values.length === 1 ? '50%' : `${(index / (values.length - 1)) * 100}%`,
      y: position(value),
    };
  });

  const band = range && {
    ...range,
    y: position(range.upper),
    height: `${((range.upper - range.lower) / (upper - lower)) * 100}%`,
  };
  return { points, latestIndex, validTarget, targetY, zeroY, band };
}

export const Sparkline = forwardRef<HTMLSpanElement, SparklineProps>(function Sparkline(
  {
    label,
    values,
    target,
    targetRange,
    zeroLine,
    highlightLatest,
    formatValue = String,
    min = Infinity,
    max = -Infinity,
    className,
    ...props
  },
  ref,
) {
  const data = chartData(values, min, max, target, targetRange);
  if (!data) return null;
  const { points, validTarget, targetY, zeroY, band } = data;
  const latest = highlightLatest && points[data.latestIndex];
  let name = label;
  if (validTarget) name += ` ${validTarget.label} ${formatValue(validTarget.value)}`;
  if (band) {
    const limits = `${formatValue(band.lower)} – ${formatValue(band.upper)}`;
    name += `${validTarget ? '.' : ''} ${band.label} ${limits}`;
  }

  return (
    <span
      {...props}
      className={classes('s2g-sparkline', className)}
      ref={ref}
      role="img"
      aria-label={name}
    >
      <svg aria-hidden="true">
        {band && <rect data-target-range="" width="100%" y={band.y} height={band.height} />}
        {zeroLine && zeroY && <line data-zero="" x2="100%" y1={zeroY} y2={zeroY} />}
        {targetY && <line data-target="" x2="100%" y1={targetY} y2={targetY} />}
        {points.map((point, index) => {
          if (!point) return null;
          const previous = points[index - 1];
          if (previous) {
            return <line key={index} x1={previous.x} y1={previous.y} x2={point.x} y2={point.y} />;
          }
          if (point !== latest && !points[index + 1]) {
            return <circle key={index} cx={point.x} cy={point.y} r="2.5" />;
          }
          return null;
        })}
        {latest && <circle data-latest="" cx={latest.x} cy={latest.y} r="3" />}
      </svg>
    </span>
  );
});
