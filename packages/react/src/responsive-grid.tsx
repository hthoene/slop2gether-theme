import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ResponsiveGridProps = ControlProps<'div'>;

export const ResponsiveGrid = forwardRef<HTMLDivElement, ResponsiveGridProps>(
  function ResponsiveGrid({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={classes('s2g-responsive-grid', className)} />;
  },
);
