import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type TimeFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'
> & {
  min?: string;
  max?: string;
  step?: number | 'any';
  value?: string;
  defaultValue?: string;
};

export const TimeField = forwardRef<HTMLInputElement, TimeFieldProps>(function TimeField(
  { className, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      type="time"
      className={classes('s2g-text-field s2g-time-field', className)}
    />
  );
});
