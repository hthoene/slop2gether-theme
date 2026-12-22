'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, lockedLinkProps, type ControlProps } from './control.js';

export type SkipLinkProps = ControlProps<'a'> & {
  href: `#${string}`;
  children: ReactNode;
};

export const SkipLink = forwardRef<HTMLAnchorElement, SkipLinkProps>(function SkipLink(
  { className, ...props },
  ref,
) {
  return (
    <a
      {...props}
      {...lockedLinkProps(props)}
      ref={ref}
      className={classes('s2g-skip-link', className)}
    />
  );
});
