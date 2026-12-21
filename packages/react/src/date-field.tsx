import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type DateFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'min' | 'max'
> & {
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
};

export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(function DateField(
  { className, ...props },
  ref,
) {
  return (
    <input
      {...props}
      ref={ref}
      type="date"
      className={classes('s2g-text-field s2g-date-field', className)}
    />
  );
});
