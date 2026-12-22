'use client';

import { forwardRef, useId } from 'react';
import type { ControlProps } from './control.js';
import { useNumbers, useTexts } from './language.js';

export const meterTexts = {
  belowRangeLabel: 'Below range',
  withinRangeLabel: 'Within range',
  aboveRangeLabel: 'Above range',
  formatThresholdDifference: (difference: number, distance: string) => {
    if (difference < 0) return `${distance} below threshold`;
    return difference > 0 ? `${distance} above threshold` : 'Threshold reached';
  },
};

export type MeterProps = Omit<
  ControlProps<'meter'>,
  | 'children'
  | 'role'
  | 'aria-valuemin'
  | 'aria-valuemax'
  | 'aria-valuenow'
  | 'min'
  | 'max'
  | 'value'
> & {
  label: string;
  min?: number;
  max: number;
  value: number;
  targetRange?: { label: string; lower: number; upper: number };
  showTargetRangeStatus?: boolean;
  belowRangeLabel?: string;
  withinRangeLabel?: string;
  aboveRangeLabel?: string;
  threshold?: { label: string; value: number };
  showThresholdDifference?: boolean;
  formatThresholdDifference?: (difference: number, distance: string) => string;
  formatValue?: (value: number) => string;
};

function meterReferences(
  min: number,
  max: number,
  threshold: MeterProps['threshold'],
  targetRange: MeterProps['targetRange'],
) {
  const position = (value: number) => `${((value - min) / (max - min)) * 100}%`;
  const marker =
    threshold && max > min && threshold.value >= min && threshold.value <= max
      ? threshold
      : undefined;
  const range =
    targetRange &&
    min <= targetRange.lower &&
    targetRange.lower < targetRange.upper &&
    targetRange.upper <= max
      ? targetRange
      : undefined;
  const markerStyle: ControlProps<'span'>['style'] = marker && {
    '--s2g-meter-position': position(marker.value),
  };
  const bandStyle: ControlProps<'span'>['style'] = range && {
    '--s2g-meter-target-lower': position(range.lower),
    '--s2g-meter-target-upper': position(range.upper),
  };
  return { marker, markerStyle, range, bandStyle };
}

function useMeter({
  label,
  min = 0,
  max,
  value,
  threshold,
  showThresholdDifference,
  formatThresholdDifference,
  targetRange,
  showTargetRangeStatus,
  belowRangeLabel,
  withinRangeLabel,
  aboveRangeLabel,
  formatValue: format,
  ...props
}: MeterProps) {
  const texts = useTexts('Meter', meterTexts, {
    belowRangeLabel,
    withinRangeLabel,
    aboveRangeLabel,
    formatThresholdDifference,
  });
  const { number } = useNumbers();
  const formatValue = format ?? ((amount: number) => number(amount));
  const thresholdId = useId();
  const rangeId = useId();
  const references = meterReferences(min, max, threshold, targetRange);
  const { marker, range } = references;
  const descriptions = [props['aria-describedby'], marker && thresholdId, range && rangeId].filter(
    Boolean,
  );
  const reading = Math.min(max, Math.max(min, value));
  let rangeStatus;
  if (showTargetRangeStatus && range) {
    if (reading < range.lower) rangeStatus = texts.belowRangeLabel;
    else if (reading > range.upper) rangeStatus = texts.aboveRangeLabel;
    else rangeStatus = texts.withinRangeLabel;
  }
  const difference = marker && showThresholdDifference ? reading - marker.value : undefined;
  const thresholdStatus =
    difference !== undefined && Number.isFinite(difference)
      ? texts.formatThresholdDifference(difference, formatValue(Math.abs(difference)))
      : undefined;

  return {
    label,
    min,
    max,
    reading,
    props,
    descriptions,
    legends: { ...references, thresholdId, rangeId, formatValue, thresholdStatus, rangeStatus },
  };
}

function MeterLegends({
  marker,
  markerStyle,
  thresholdId,
  thresholdStatus,
  range,
  bandStyle,
  rangeId,
  rangeStatus,
  formatValue,
}: ReturnType<typeof useMeter>['legends']) {
  return (
    <>
      {marker && (
        <>
          <span data-marker="" aria-hidden="true" style={markerStyle} />
          <span data-threshold="" id={thresholdId} aria-hidden="true">
            <bdi>
              {marker.label} <bdi>{formatValue(marker.value)}</bdi>
              {thresholdStatus && (
                <>
                  {' '}
                  (<bdi data-threshold-difference="">{thresholdStatus}</bdi>)
                </>
              )}
            </bdi>
          </span>
        </>
      )}
      {range && (
        <>
          <span data-band="" aria-hidden="true" style={bandStyle} />
          <span data-target-range="" id={rangeId} aria-hidden="true">
            <bdi>
              {range.label} <bdi>{formatValue(range.lower)}</bdi> –{' '}
              <bdi>{formatValue(range.upper)}</bdi>
              {rangeStatus && (
                <>
                  {' '}
                  (<bdi data-range-status="">{rangeStatus}</bdi>)
                </>
              )}
            </bdi>
          </span>
        </>
      )}
    </>
  );
}

export const Meter = forwardRef<HTMLMeterElement, MeterProps>(function Meter(input, ref) {
  const { label, min, max, reading, props, descriptions, legends } = useMeter(input);
  const { formatValue } = legends;
  const current = formatValue(reading);
  const lower = formatValue(min);
  const upper = formatValue(max);

  return (
    <label className="s2g-meter" dir={props.dir}>
      <span>{label}</span>
      <strong aria-hidden="true">
        <bdi>{current}</bdi>
      </strong>
      <meter
        {...props}
        ref={ref}
        min={min}
        max={max}
        value={reading}
        aria-describedby={descriptions.join(' ') || undefined}
        aria-valuetext={props['aria-valuetext'] ?? `${current} (${lower} – ${upper})`}
      />
      <small aria-hidden="true">
        <bdi>{lower}</bdi>
      </small>
      <small aria-hidden="true">
        <bdi>{upper}</bdi>
      </small>
      <MeterLegends {...legends} />
    </label>
  );
});
