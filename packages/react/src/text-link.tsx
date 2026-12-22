'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, lockedLinkProps, type ControlProps } from './control.js';

export type TextLinkProps = ControlProps<'a'> & {
  href: string;
  children: ReactNode;
};

export const TextLink = forwardRef<HTMLAnchorElement, TextLinkProps>(function TextLink(
  { className, ...props },
  ref,
) {
  return (
    <a
      {...props}
      {...lockedLinkProps(props)}
      ref={ref}
      className={classes('s2g-text-link', className)}
    />
  );
});
