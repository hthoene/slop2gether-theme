import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type BottomNavigationProps = ControlProps<'nav'> & {
  'aria-label': string;
  children: ReactNode;
};

export const BottomNavigation = forwardRef<HTMLElement, BottomNavigationProps>(
  function BottomNavigation({ className, ...props }, ref) {
    return <nav {...props} className={classes('s2g-bottom-navigation', className)} ref={ref} />;
  },
);
