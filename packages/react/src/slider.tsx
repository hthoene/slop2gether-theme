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
  marks?: readonly number[];
  showBounds?: boolean;
  formatValue?: (value: number) => string;
};

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { label, value, marks, showBounds, formatValue, ...props },
  ref,
) {
  const formatted = formatValue?.(value);
  const { min = 0, max = 100 } = props;
  const span = max - min;
  const ticks =
    marks && span > 0 && Number.isFinite(span)
      ? [...new Set(marks)].filter((mark) => mark >= min && mark <= max)
      : [];
  const position = (point: number) => `${((point - min) / span) * 100}%`;

  return (
    <label className="s2g-slider">
      <span>{label}</span>
      <span aria-hidden="true">{formatted ?? value}</span>
      {ticks.length > 0 && (
        <span data-marks="" dir={props.dir} aria-hidden="true">
          <span style={{ inlineSize: position(value) }} />
          {ticks.map((mark) => (
            <i key={mark} style={{ insetInlineStart: position(mark) }} />
          ))}
        </span>
      )}
      <input
        {...props}
        ref={ref}
        type="range"
        value={value}
        aria-valuetext={props['aria-valuetext'] ?? formatted}
      />
      {showBounds && (
        <span data-bounds="" dir={props.dir} aria-hidden="true">
          <bdi>{formatValue?.(min) ?? min}</bdi>
          <bdi>{formatValue?.(max) ?? max}</bdi>
        </span>
      )}
    </label>
  );
});
