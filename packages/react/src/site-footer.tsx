import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { TextLink, type TextLinkProps } from './text-link.js';

export type SiteFooterGroup = {
  heading: string;
  links: readonly TextLinkProps[];
};

export type SiteFooterProps = ControlProps<'footer'> & {
  navigationLabel: string;
  groups: readonly SiteFooterGroup[];
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
};

export const SiteFooter = forwardRef<HTMLElement, SiteFooterProps>(function SiteFooter(
  { navigationLabel, groups, headingAs: Heading = 'h2', children, className, ...props },
  ref,
) {
  const visible = groups.filter((group) => group.links.length);
  return (
    <footer {...props} ref={ref} className={classes('s2g-site-footer', className)}>
      {children != null && <div>{children}</div>}
      {visible.length > 0 && (
        <nav aria-label={navigationLabel}>
          {visible.map(({ heading, links }) => (
            <div key={heading}>
              <Heading>{heading}</Heading>
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <TextLink {...link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      )}
    </footer>
  );
});
