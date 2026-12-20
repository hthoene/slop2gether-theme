import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type DialogProps = Omit<ControlProps<'dialog'>, 'open' | 'closedby'> &
  ({ 'aria-labelledby': string } | { 'aria-label': string });

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { className, ...props },
  ref,
) {
  return <dialog {...props} ref={ref} className={classes('s2g-dialog', className)} />;
});
