'use client';

import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { classes, lockedLinkProps, type ControlProps } from './control.js';
import { Popover } from './popover.js';
import { useTexts } from './language.js';

export const breadcrumbsTexts = {
  moreLabel: 'More parent pages',
};

export type BreadcrumbLink = Omit<ControlProps<'a'>, 'children' | 'aria-current'> & {
  label: string;
  href: string;
};

export type BreadcrumbsProps = Omit<ControlProps<'nav'>, 'children'> & {
  'aria-label': string;
  parents: readonly BreadcrumbLink[];
  current: string;
  maxVisibleParents?: number;
  fitToWidth?: boolean;
  moreLabel?: string | ((count: number) => string);
};

function parentLink({ label, ...link }: BreadcrumbLink) {
  return (
    <a key={link.href} {...link} {...lockedLinkProps(link)}>
      <bdi>{label}</bdi>
    </a>
  );
}

function parentItem(parent: BreadcrumbLink) {
  return <li key={parent.href}>{parentLink(parent)}</li>;
}

function MoreIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
      <circle cx="3" cy="8" r="1.5" />
      <circle cx="8" cy="8" r="1.5" />
      <circle cx="13" cy="8" r="1.5" />
    </svg>
  );
}

const PathMeasure = forwardRef<HTMLOListElement, Pick<BreadcrumbsProps, 'parents' | 'current'>>(
  function PathMeasure({ parents, current }, ref) {
    return (
      <ol ref={ref} className="s2g-breadcrumbs-measure" aria-hidden="true">
        {parents.map(({ label, href, className, style }) => (
          <li key={href}>
            <a className={className} style={style}>
              <bdi>{label}</bdi>
            </a>
          </li>
        ))}
        <li>
          <bdi>{current}</bdi>
        </li>
        <li>
          <span className="s2g-button">
            <MoreIcon />
          </span>
        </li>
      </ol>
    );
  },
);

function hiddenCount(list: HTMLOListElement, measure: HTMLOListElement, needsButton: boolean) {
  const available = list.getBoundingClientRect().width;
  const gap = parseFloat(getComputedStyle(list).columnGap);
  const widths = Array.from(measure.children, (item) => item.getBoundingClientRect().width + gap);
  const button = widths.pop()!;
  let width = widths.reduce((sum, item) => sum + item, -gap);
  if (!needsButton && width <= available) return 0;

  width += button;
  let hidden = 0;
  // Skip the root and always leave the nearest parent and current page inline.
  while (width > available && hidden < widths.length - 3) {
    hidden++;
    width -= widths[hidden];
  }
  return hidden;
}

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function usePathWidth(enabled: boolean, parents: readonly BreadcrumbLink[], limit: number) {
  const list = useRef<HTMLOListElement>(null);
  const measure = useRef<HTMLOListElement>(null);
  const previousFocus = useRef<{ active: Element; index: number } | null>(null);
  const [hidden, setHidden] = useState(0);

  useClientLayoutEffect(() => {
    const row = list.current!;
    const sizes = measure.current;
    if (!sizes) return;

    const resize = () => {
      const next = hiddenCount(row, sizes, parents.length > limit);
      if (next === hidden) return;
      const active = row.ownerDocument.activeElement;
      if (active && row.contains(active)) {
        // The popover preserves path order, even for disabled links without an href.
        const index = active.matches('button')
          ? 1
          : Array.from(row.querySelectorAll('a')).findIndex((link) => link === active);
        previousFocus.current = { active, index };
      }
      setHidden(next);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(row);
    for (const item of sizes.children) observer.observe(item);
    return () => observer.disconnect();
  }, [enabled, parents, limit, hidden]);

  useClientLayoutEffect(() => {
    const previous = previousFocus.current;
    previousFocus.current = null;
    if (!previous || previous.active.isConnected) return;
    const row = list.current!;
    const link = row.querySelectorAll('a')[previous.index];
    const target = link?.matches('li > a') ? link : row.querySelector('button');
    target?.focus({ preventScroll: true });
  }, [hidden]);

  return { list, measure, hidden: enabled ? hidden : 0 };
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  {
    parents,
    current,
    maxVisibleParents = parents.length,
    fitToWidth = false,
    moreLabel,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('Breadcrumbs', breadcrumbsTexts, { moreLabel });
  const limit = Number.isSafeInteger(maxVisibleParents) ? maxVisibleParents : parents.length;
  const auto = fitToWidth && parents.length > 2 && limit > 2;
  const { list, measure, hidden } = usePathWidth(auto, parents, limit);
  const visible = Math.max(2, Math.min(limit, parents.length - hidden));
  const middle = parents.slice(1, 1 + Math.max(0, parents.length - visible));

  return (
    <nav {...props} className={classes('s2g-breadcrumbs', className)} ref={ref}>
      <ol ref={list} role="list" data-s2g-popover-anchor={middle.length ? '' : undefined}>
        {parents[0] && parentItem(parents[0])}
        {middle.length > 0 && (
          <li>
            <Popover
              triggerProps={{
                'aria-label':
                  typeof texts.moreLabel === 'function'
                    ? texts.moreLabel(middle.length)
                    : texts.moreLabel,
              }}
              label={<MoreIcon />}
              onClick={(event) => {
                if (event.target instanceof Element && event.target.closest('a')) {
                  event.currentTarget.hidePopover();
                }
              }}
            >
              {middle.map(parentLink)}
            </Popover>
          </li>
        )}
        {parents.slice(1 + middle.length).map(parentItem)}
        <li>
          <span aria-current="page">
            <bdi>{current}</bdi>
          </span>
        </li>
      </ol>
      {auto && <PathMeasure ref={measure} parents={parents} current={current} />}
    </nav>
  );
});
