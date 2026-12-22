'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const previousNextTexts = {
  previousLabel: 'Previous',
  nextLabel: 'Next',
};

export type PreviousNextLink = Omit<ControlProps<'a'>, 'children' | 'rel' | 'title'> & {
  href: string;
  title: ReactNode;
};

export type PreviousNextProps = Omit<ControlProps<'nav'>, 'children'> & {
  'aria-label': string;
  previous?: PreviousNextLink;
  next?: PreviousNextLink;
  position?: ReactNode;
  previousLabel?: ReactNode;
  nextLabel?: ReactNode;
};

export const PreviousNext = forwardRef<HTMLElement, PreviousNextProps>(function PreviousNext(
  { previous, next, position, previousLabel, nextLabel, className, ...props },
  ref,
) {
  const texts = useTexts('PreviousNext', previousNextTexts, { previousLabel, nextLabel });
  if (!previous && !next) return null;

  function link({ title, ...anchor }: PreviousNextLink, rel: 'prev' | 'next', label: ReactNode) {
    return (
      <a {...anchor} rel={rel}>
        <span>{label}</span> <strong>{title}</strong>
      </a>
    );
  }

  return (
    <nav {...props} ref={ref} className={classes('s2g-previous-next', className)}>
      <div>
        {position != null && <p>{position}</p>}
        {previous && link(previous, 'prev', texts.previousLabel)}
        {next && link(next, 'next', texts.nextLabel)}
      </div>
    </nav>
  );
});
