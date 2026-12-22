'use client';

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const disclosureTexts = {
  unsavedLabel: 'Unsaved changes',
};

export type DisclosureProps = Omit<ComponentPropsWithoutRef<'details'>, 'style'> &
  Pick<ControlProps<'button'>, 'style'> & {
    summary: string;
    dirty?: boolean;
    unsavedLabel?: string;
    error?: string | null;
    children: ReactNode;
  };

export const Disclosure = forwardRef<HTMLDetailsElement, DisclosureProps>(function Disclosure(
  { summary, dirty, unsavedLabel, error, children, className, ...props },
  ref,
) {
  const texts = useTexts('Disclosure', disclosureTexts, { unsavedLabel });
  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const message = error?.trim();
  const description = [dirty && texts.unsavedLabel, message].filter(Boolean).join('. ');
  return (
    <details {...props} className={classes('s2g-disclosure', className)} ref={ref}>
      <summary
        data-dirty={dirty}
        aria-description={description || undefined}
        aria-disabled={props['aria-disabled']}
        onClick={locked ? (event) => event.preventDefault() : undefined}
      >
        {summary}
        {error !== undefined && (
          <span className="s2g-disclosure-error" aria-hidden="true">
            {message ? '!' : null}
          </span>
        )}
      </summary>
      <div aria-disabled={locked ? false : undefined}>{children}</div>
    </details>
  );
});
