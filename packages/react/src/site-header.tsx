'use client';

import { forwardRef, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { connectSiteHeader } from '@slop2gether/theme/components/site-header.mjs';
import { Button } from './button.js';
import { classes, lockedLinkProps, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const siteHeaderTexts = {
  menuLabel: 'Menu',
};

export type SiteHeaderLink = Omit<ControlProps<'a'>, 'children'> & {
  href: string;
  label: string;
};

export type SiteHeaderProps = Omit<ControlProps<'header'>, 'children'> & {
  brand: Omit<SiteHeaderLink, 'label'> & { label: ReactNode };
  links: readonly SiteHeaderLink[];
  navigationLabel: string;
  menuLabel?: string;
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const SiteHeader = forwardRef<HTMLElement, SiteHeaderProps>(function SiteHeader(
  { brand, links, navigationLabel, menuLabel, className, ...props },
  ref,
) {
  const texts = useTexts('SiteHeader', siteHeaderTexts, { menuLabel });
  const nav = useRef<HTMLElement>(null);
  useClientLayoutEffect(() => connectSiteHeader(nav.current!.parentElement!), []);
  const { label, ...home } = brand;

  return (
    <header
      data-s2g-popover-anchor=""
      {...props}
      className={classes('s2g-site-header', className)}
      ref={ref}
    >
      <a {...home} {...lockedLinkProps(home)}>
        {label}
      </a>
      <nav aria-label={navigationLabel} ref={nav}>
        <Button>{texts.menuLabel}</Button>
        <div>
          {links.map(({ label, ...link }) => (
            <a key={link.href} {...link} {...lockedLinkProps(link)}>
              <bdi>{label}</bdi>
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
});
