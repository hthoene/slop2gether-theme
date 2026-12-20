import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ProgressProps = Omit<
  ControlProps<'progress'>,
  'role' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow' | 'max' | 'value'
> & {
  max?: number;
  value?: number;
};

export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress(
  { className, ...props },
  ref,
) {
  return <progress {...props} ref={ref} className={classes('s2g-progress', className)} />;
});
