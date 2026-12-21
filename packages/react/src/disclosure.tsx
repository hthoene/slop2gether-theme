import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type DisclosureProps = Omit<ComponentPropsWithoutRef<'details'>, 'style'> &
  Pick<ControlProps<'button'>, 'style'> & {
    summary: string;
    error?: string | null;
    children: ReactNode;
  };

export const Disclosure = forwardRef<HTMLDetailsElement, DisclosureProps>(function Disclosure(
  { summary, error, children, className, ...props },
  ref,
) {
  const message = error?.trim();
  return (
    <details {...props} className={classes('s2g-disclosure', className)} ref={ref}>
      <summary aria-description={message || undefined}>
        {summary}
        {error !== undefined && (
          <span className="s2g-disclosure-error" aria-hidden="true">
            {message ? '!' : null}
          </span>
        )}
      </summary>
      <div>{children}</div>
    </details>
  );
});
