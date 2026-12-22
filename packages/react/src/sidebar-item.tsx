'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, lockedLinkProps, type ControlProps } from './control.js';

export type SidebarItemProps = ControlProps<'a'> & {
  href: string;
  children: ReactNode;
  icon?: ReactNode;
  count?: number | string | null;
};

export const SidebarItem = forwardRef<HTMLAnchorElement, SidebarItemProps>(function SidebarItem(
  { children, icon, count, className, ...props },
  ref,
) {
  return (
    <a
      {...props}
      {...lockedLinkProps(props)}
      ref={ref}
      className={classes('s2g-sidebar-item', className)}
    >
      {icon}
      <span>{children}</span>
      {count != null && <span className="s2g-sidebar-count">{count}</span>}
    </a>
  );
});
