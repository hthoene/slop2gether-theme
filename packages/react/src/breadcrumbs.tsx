import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { Popover } from './popover.js';

export type BreadcrumbLink = Omit<ControlProps<'a'>, 'children' | 'aria-current'> & {
  label: string;
  href: string;
};

export type BreadcrumbsProps = Omit<ControlProps<'nav'>, 'children'> & {
  'aria-label': string;
  parents: readonly BreadcrumbLink[];
  current: string;
  maxVisibleParents?: number;
  moreLabel?: string;
};

function parentLink({ label, ...link }: BreadcrumbLink) {
  return (
    <a key={link.href} {...link}>
      <bdi>{label}</bdi>
    </a>
  );
}

function parentItem(parent: BreadcrumbLink) {
  return <li key={parent.href}>{parentLink(parent)}</li>;
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  {
    parents,
    current,
    maxVisibleParents = parents.length,
    moreLabel = 'More parent pages',
    className,
    ...props
  },
  ref,
) {
  const limit = Number.isSafeInteger(maxVisibleParents)
    ? Math.max(2, maxVisibleParents)
    : parents.length;
  const middle = parents.slice(1, 1 + Math.max(0, parents.length - limit));

  return (
    <nav {...props} className={classes('s2g-breadcrumbs', className)} ref={ref}>
      <ol role="list" data-s2g-popover-anchor={middle.length ? '' : undefined}>
        {parents[0] && parentItem(parents[0])}
        {middle.length > 0 && (
          <li>
            <Popover
              triggerProps={{ 'aria-label': moreLabel }}
              label={
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
                  <circle cx="3" cy="8" r="1.5" />
                  <circle cx="8" cy="8" r="1.5" />
                  <circle cx="13" cy="8" r="1.5" />
                </svg>
              }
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
    </nav>
  );
});
