import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type DialogProps = Omit<ControlProps<'dialog'>, 'open'> & {
  stickyHeader?: boolean;
  stickyActions?: boolean;
  placement?: 'center' | 'start' | 'end' | 'bottom';
} & ({ 'aria-labelledby': string } | { 'aria-label': string });

export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { className, stickyHeader, stickyActions, placement = 'center', closedby = 'any', ...props },
  ref,
) {
  return (
    <dialog
      {...props}
      data-placement={placement}
      data-sticky-header={stickyHeader || undefined}
      data-sticky-actions={stickyActions || undefined}
      closedby={closedby}
      ref={ref}
      className={classes('s2g-dialog', className)}
    />
  );
});
