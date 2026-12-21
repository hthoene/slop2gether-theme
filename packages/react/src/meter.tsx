import { forwardRef } from 'react';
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
  formatValue?: (value: number) => string;
};

export const Meter = forwardRef<HTMLMeterElement, MeterProps>(function Meter(
  { label, min = 0, max, value, formatValue = String, ...props },
  ref,
) {
  const reading = Math.min(max, Math.max(min, value));
  const current = formatValue(reading);
  const lower = formatValue(min);
  const upper = formatValue(max);

  return (
    <label className="s2g-meter">
      <span>{label}</span>
      <strong aria-hidden="true">{current}</strong>
      <meter
        {...props}
        ref={ref}
        min={min}
        max={max}
        value={reading}
        aria-valuetext={props['aria-valuetext'] ?? `${current} (${lower} – ${upper})`}
      />
      <small aria-hidden="true">{lower}</small>
      <small aria-hidden="true">{upper}</small>
    </label>
  );
});
