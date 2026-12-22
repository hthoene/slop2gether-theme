'use client';

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { SliderMarks } from './slider-marks.js';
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

const adjustmentKeys = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

function useLockedRange(locked: boolean, value: number) {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const range = input.current;
    if (!range || !locked) return;

    const focusOnly = (event: Event) => {
      event.preventDefault();
      range.focus();
    };
    const restore = (event: Event) => {
      event.stopPropagation();
      range.valueAsNumber = value;
    };

    // React delegates touchstart passively, so cancel native dragging on the input itself.
    const controller = new AbortController();
    const { signal } = controller;
    range.addEventListener('touchstart', focusOnly, { passive: false, signal });
    range.addEventListener('mousedown', focusOnly, { signal });
    range.addEventListener('input', restore, { signal });
    range.addEventListener('change', restore, { signal });
    return () => controller.abort();
  }, [locked, value]);
  return input;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  { label, value, marks, showBounds, formatValue, ...props },
  ref,
) {
  const locked =
    props.readOnly || props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const input = useLockedRange(locked, value);
  useImperativeHandle(ref, () => input.current!, []);
  const formatted = formatValue?.(value);
  const { min = 0, max = 100 } = props;

  return (
    <label className="s2g-slider">
      <span>{label}</span>
      <span aria-hidden="true">{formatted ?? value}</span>
      <SliderMarks min={min} max={max} marks={marks} value={value} dir={props.dir} />
      <input
        {...props}
        ref={input}
        type="range"
        value={value}
        aria-readonly={props.readOnly ?? props['aria-readonly']}
        onInputCapture={locked ? undefined : props.onInputCapture}
        onKeyDown={(event) => {
          if (locked && adjustmentKeys.has(event.key)) event.preventDefault();
          props.onKeyDown?.(event);
        }}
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
