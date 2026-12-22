'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { useNumbers, useTexts } from './language.js';

export const sparklineTexts = {
  targetDifferenceLabel: (target: string) => `vs ${target}`,
  belowRangeLabel: 'Below range',
  withinRangeLabel: 'Within range',
  aboveRangeLabel: 'Above range',
  lowestLabel: 'Lowest',
  highestLabel: 'Highest',
};

export type SparklineProps = Omit<ControlProps<'span'>, 'children'> & {
  label: string;
  target?: { label: string; value: number };
  showTargetDifference?: boolean;
  targetDifferenceLabel?: string;
  formatTargetDifference?: (difference: number) => string;
  targetRange?: { label: string; lower: number; upper: number };
  showTargetRangeStatus?: boolean;
  belowRangeLabel?: string;
  withinRangeLabel?: string;
  aboveRangeLabel?: string;
  zeroLine?: boolean;
  highlightLatest?: boolean;
  highlightExtremes?: boolean;
  lowestLabel?: string;
  highestLabel?: string;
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
  const readings = values.filter((value): value is number => Number.isFinite(value));
  if (!readings.length) return null;

  const lowest = Math.min(...readings);
  const highest = Math.max(...readings);
  const scale = [lowest, highest];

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
      value,
      x: values.length === 1 ? '50%' : `${(index / (values.length - 1)) * 100}%`,
      y: position(value),
    };
  });

  const band = range && {
    ...range,
    y: position(range.upper),
    height: `${((range.upper - range.lower) / (upper - lower)) * 100}%`,
  };
  return { points, lowest, highest, latestIndex, validTarget, targetY, zeroY, band };
}

export const Sparkline = forwardRef<HTMLSpanElement, SparklineProps>(function Sparkline(
  {
    label,
    values,
    target,
    showTargetDifference,
    targetDifferenceLabel,
    formatTargetDifference: formatDifference,
    targetRange,
    showTargetRangeStatus,
    belowRangeLabel,
    withinRangeLabel,
    aboveRangeLabel,
    zeroLine,
    highlightLatest,
    highlightExtremes,
    lowestLabel,
    highestLabel,
    formatValue: format,
    min = Infinity,
    max = -Infinity,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('Sparkline', sparklineTexts, {
    belowRangeLabel,
    withinRangeLabel,
    aboveRangeLabel,
    lowestLabel,
    highestLabel,
  });
  const { number, signed } = useNumbers();
  const formatValue = format ?? ((value: number) => number(value));
  const formatTargetDifference = formatDifference ?? signed;
  const data = chartData(values, min, max, target, targetRange);
  if (!data) return null;
  const { points, lowest, highest, validTarget, targetY, zeroY, band } = data;
  const lastReading = points[data.latestIndex];
  const latest = highlightLatest && lastReading;
  const delta =
    showTargetDifference && validTarget && lastReading
      ? lastReading.value - validTarget.value
      : NaN;
  const difference = validTarget &&
    Number.isFinite(delta) && {
      label: targetDifferenceLabel ?? texts.targetDifferenceLabel(validTarget.label),
      text: formatTargetDifference(delta),
    };
  const details = [];
  let rangeStatus: string | undefined;
  if (validTarget) details.push(`${validTarget.label} ${formatValue(validTarget.value)}`);
  if (difference) details.push(`${difference.label} ${difference.text}`);
  if (band) {
    details.push(`${band.label} ${formatValue(band.lower)} – ${formatValue(band.upper)}`);
    if (showTargetRangeStatus && lastReading) {
      if (lastReading.value < band.lower) rangeStatus = texts.belowRangeLabel;
      else if (lastReading.value > band.upper) rangeStatus = texts.aboveRangeLabel;
      else rangeStatus = texts.withinRangeLabel;
      details.push(rangeStatus);
    }
  }
  if (highlightExtremes) {
    details.push(
      `${texts.lowestLabel} ${formatValue(lowest)}`,
      `${texts.highestLabel} ${formatValue(highest)}`,
    );
  }

  return (
    <span
      {...props}
      className={classes('s2g-sparkline', className)}
      ref={ref}
      role="img"
      aria-label={details.length ? `${label} ${details.join('. ')}` : label}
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
        {highlightExtremes &&
          points.map((point, index) => {
            if (!point || (point.value !== lowest && point.value !== highest)) return null;
            return (
              <svg key={index} x={point.x} y={point.y} width="1" height="1" overflow="visible">
                {point.value === lowest && <path data-lowest="" d="M-3.5 5H3.5L0 9Z" />}
                {point.value === highest && <path data-highest="" d="M-3.5 -5H3.5L0 -9Z" />}
              </svg>
            );
          })}
        {latest && <circle data-latest="" cx={latest.x} cy={latest.y} r="3" />}
      </svg>
      {difference && (
        <span data-target-difference="">
          <bdi>{difference.label}</bdi> <bdi>{difference.text}</bdi>
        </span>
      )}
      {rangeStatus && (
        <span data-range-status="">
          <bdi>{rangeStatus}</bdi>
        </span>
      )}
    </span>
  );
});
