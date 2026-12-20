import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type BadgeProps = Omit<ControlProps<'span'>, 'children'> & {
  variant?: 'neutral' | 'info' | 'success' | 'warning' | 'error';
  children: string;
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = 'neutral', children, className, ...props },
  ref,
) {
  return (
    <span {...props} ref={ref} className={classes('s2g-badge', className)} data-variant={variant}>
      {children}
    </span>
  );
});
