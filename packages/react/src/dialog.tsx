import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type DialogProps = Omit<ControlProps<'dialog'>, 'open'> &
  ({ 'aria-labelledby': string } | { 'aria-label': string });

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { className, closedby = 'any', ...props },
  ref,
) {
  return (
    <dialog {...props} closedby={closedby} ref={ref} className={classes('s2g-dialog', className)} />
  );
});
