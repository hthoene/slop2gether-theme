import { forwardRef } from 'react';
import type { ControlProps } from './control.js';

export type SliderProps = Omit<
  ControlProps<'input'>,
  | 'children'
  | 'type'
  | 'role'
  | 'aria-valuemin'
  | 'aria-valuemax'
  | 'aria-valuenow'
  | 'defaultValue'
  | 'value'
  | 'min'
  | 'max'
  | 'step'
> & {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number | 'any';
  formatValue?: (value: number) => string;
};

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { label, value, formatValue, ...props },
  ref,
) {
  const formatted = formatValue?.(value);

  return (
    <label className="s2g-slider">
      <span>{label}</span>
      <span aria-hidden="true">{formatted ?? value}</span>
      <input
        {...props}
        ref={ref}
        type="range"
        value={value}
        aria-valuetext={props['aria-valuetext'] ?? formatted}
      />
    </label>
  );
});
