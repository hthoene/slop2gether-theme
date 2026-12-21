import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type DividerProps = Omit<
  ControlProps<'div'>,
  'children' | 'role' | 'aria-orientation' | 'aria-label' | 'tabIndex'
> &
  ({ orientation?: 'horizontal'; label?: string } | { orientation: 'vertical'; label?: never });

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = 'horizontal', label, className, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-divider', className)}
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
    >
      {label}
    </div>
  );
});
