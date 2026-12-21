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
  threshold?: { label: string; value: number };
  formatValue?: (value: number) => string;
};

export const Meter = forwardRef<HTMLMeterElement, MeterProps>(function Meter(
  { label, min = 0, max, value, threshold, formatValue = String, ...props },
  ref,
) {
  const thresholdId = useId();
  const marker =
    threshold && max > min && threshold.value >= min && threshold.value <= max
      ? threshold
      : undefined;
  const position: ControlProps<'span'>['style'] = marker && {
    '--s2g-meter-position': `${((marker.value - min) / (max - min)) * 100}%`,
  };
  const descriptions = [props['aria-describedby'], marker && thresholdId].filter(Boolean);
  const reading = Math.min(max, Math.max(min, value));
  const current = formatValue(reading);
  const lower = formatValue(min);
  const upper = formatValue(max);

  return (
    <label className="s2g-meter" dir={props.dir}>
      <span>{label}</span>
      <strong aria-hidden="true">{current}</strong>
      <meter
        {...props}
        ref={ref}
        min={min}
        max={max}
        value={reading}
        aria-describedby={descriptions.join(' ') || undefined}
        aria-valuetext={props['aria-valuetext'] ?? `${current} (${lower} – ${upper})`}
      />
      <small aria-hidden="true">{lower}</small>
      <small aria-hidden="true">{upper}</small>
      {marker && (
        <>
          <span data-marker="" aria-hidden="true" style={position} />
          <span data-threshold="" id={thresholdId} aria-hidden="true">
            <span>
              {marker.label} <bdi>{formatValue(marker.value)}</bdi>
            </span>
          </span>
        </>
      )}
    </label>
  );
});
