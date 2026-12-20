import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type BreadcrumbLink = Omit<ControlProps<'a'>, 'children' | 'aria-current'> & {
  label: string;
  href: string;
};

export type BreadcrumbsProps = Omit<ControlProps<'nav'>, 'children'> & {
  'aria-label': string;
  parents: readonly BreadcrumbLink[];
  current: string;
};

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { parents, current, className, ...props },
  ref,
) {
  return (
    <nav {...props} className={classes('s2g-breadcrumbs', className)} ref={ref}>
      <ol role="list">
        {parents.map(({ label, ...link }) => (
          <li key={link.href}>
            <a {...link}>{label}</a>
          </li>
        ))}
        <li>
          <span aria-current="page">{current}</span>
        </li>
      </ol>
    </nav>
  );
});
