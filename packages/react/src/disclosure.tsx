import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type DisclosureProps = Omit<ComponentPropsWithoutRef<'details'>, 'style'> &
  Pick<ControlProps<'button'>, 'style'> & {
    summary: string;
    children: ReactNode;
  };

export const Disclosure = forwardRef<HTMLDetailsElement, DisclosureProps>(function Disclosure(
  { summary, children, className, ...props },
  ref,
) {
  return (
    <details {...props} className={classes('s2g-disclosure', className)} ref={ref}>
      <summary>{summary}</summary>
      <div>{children}</div>
    </details>
  );
});
