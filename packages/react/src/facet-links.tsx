'use client';

import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const facetLinksTexts = {
  removeLabel: 'Remove filter',
};

export type FacetLink = {
  /** Where choosing this value leads. For the current value, the address without it. */
  href: string;
  label: string;
  count: number;
  current?: boolean;
};

export type FacetLinksProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  items: readonly FacetLink[];
  removeLabel?: string;
};

export const FacetLinks = forwardRef<HTMLDivElement, FacetLinksProps>(function FacetLinks(
  { label, items, removeLabel, className, ...props },
  ref,
) {
  const texts = useTexts('FacetLinks', facetLinksTexts, { removeLabel });
  const id = useId();
  if (!items.length) return null;

  return (
    <div
      aria-labelledby={id}
      {...props}
      ref={ref}
      role="group"
      className={classes('s2g-facet-links', className)}
    >
      <span id={id}>{label}</span>
      <ul role="list">
        {items.map((item) => (
          <li key={item.label}>
            <a
              href={item.count || item.current ? item.href : undefined}
              aria-current={item.current ? 'true' : undefined}
            >
              <span className="s2g-facet-links-label">{item.label}</span>{' '}
              <span className="s2g-facet-links-count">
                <span>{item.count}</span>
                <svg aria-hidden="true" viewBox="0 0 12 12" fill="none">
                  <path d="m2 2 8 8m0-8-8 8" />
                </svg>
              </span>
              {item.current && <span className="s2g-facet-links-note">{texts.removeLabel}</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
});
