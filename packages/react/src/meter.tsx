import { forwardRef, useId } from 'react';
import type { ControlProps } from './control.js';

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

export const Meter = forwardRef<HTMLMeterElement, MeterProps>(function Meter(
  {
    label,
    min = 0,
    max,
    value,
    threshold,
    targetRange,
    showTargetRangeStatus,
    belowRangeLabel = 'Below range',
    withinRangeLabel = 'Within range',
    aboveRangeLabel = 'Above range',
    formatValue = String,
    ...props
  },
  ref,
) {
  const thresholdId = useId();
  const rangeId = useId();
  const { marker, markerStyle, range, bandStyle } = meterReferences(
    min,
    max,
    threshold,
    targetRange,
  );
  const descriptions = [props['aria-describedby'], marker && thresholdId, range && rangeId].filter(
    Boolean,
  );
  const reading = Math.min(max, Math.max(min, value));
  let rangeStatus;
  if (showTargetRangeStatus && range) {
    if (reading < range.lower) rangeStatus = belowRangeLabel;
    else if (reading > range.upper) rangeStatus = aboveRangeLabel;
    else rangeStatus = withinRangeLabel;
  }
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
      {marker && (
        <>
          <span data-marker="" aria-hidden="true" style={markerStyle} />
          <span data-threshold="" id={thresholdId} aria-hidden="true">
            <bdi>
              {marker.label} <bdi>{formatValue(marker.value)}</bdi>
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
    </label>
  );
});
