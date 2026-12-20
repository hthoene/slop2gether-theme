import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type SelectProps = ControlProps<'select'>;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, ...props },
  ref,
) {
  return <select {...props} ref={ref} className={classes('s2g-select', className)} />;
});
