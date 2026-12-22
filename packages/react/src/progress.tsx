'use client';

import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';
import { useNumbers, useTexts } from './language.js';

export const progressTexts = {
  indeterminateLabel: 'In progress',
};

export type ProgressProps = Omit<
  ControlProps<'progress'>,
  'role' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow' | 'max' | 'value'
> & {
  label?: string;
  max?: number;
  value?: number;
  formatValue?: (value: number, max: number) => string;
  indeterminateLabel?: string;
};

function percentage(value: number, max: number) {
  return value === max ? 100 : Math.min(99, Math.round((value / max) * 100));
}

export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress(
  { label, formatValue, indeterminateLabel, className, ...props },
  ref,
) {
  const texts = useTexts('Progress', progressTexts, { indeterminateLabel });
  const { percent } = useNumbers();
  const statusId = useId();
  const barClass = classes('s2g-progress', className);
  if (!label) return <progress {...props} ref={ref} className={barClass} />;

  const format =
    formatValue ?? ((amount: number, limit: number) => percent(percentage(amount, limit)));
  const { value, max = 1 } = props;
  const total = Number.isFinite(max) && max > 0 ? max : 1;
  const unknown = value === undefined || !Number.isFinite(value);
  const reading = unknown
    ? texts.indeterminateLabel
    : format(Math.min(total, Math.max(0, value)), total);
  const describeReading = unknown || formatValue;
  const descriptions = [props['aria-describedby'], describeReading && statusId].filter(Boolean);

  return (
    <label className="s2g-progress-label" dir={props.dir}>
      <span>{label}</span>
      <strong id={statusId} aria-hidden="true">
        <bdi>{reading}</bdi>
      </strong>
      <progress
        {...props}
        ref={ref}
        className={barClass}
        aria-describedby={descriptions.join(' ') || undefined}
      />
    </label>
  );
});
