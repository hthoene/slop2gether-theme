import { forwardRef, type ReactNode } from 'react';
import { classes } from './control.js';
import { DescriptionList, type DescriptionListItem } from './description-list.js';
import { ResponsiveGrid } from './responsive-grid.js';
import { Section, type SectionProps } from './section.js';
import { TextLink, type TextLinkProps } from './text-link.js';

export type ContactSectionProps = Omit<SectionProps, 'children'> & {
  address?: ReactNode;
  links: readonly TextLinkProps[];
  hours?: {
    label: string;
    items: readonly DescriptionListItem[];
  };
};

export const ContactSection = forwardRef<HTMLElement, ContactSectionProps>(function ContactSection(
  { address, links, hours, className, ...props },
  ref,
) {
  return (
    <Section {...props} ref={ref} className={classes('s2g-contact-section', className)}>
      <ResponsiveGrid>
        <address>
          {address}
          {links.length > 0 && (
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <TextLink {...link} />
                </li>
              ))}
            </ul>
          )}
        </address>
        {hours && hours.items.length > 0 && (
          <div>
            <strong>{hours.label}</strong>
            <DescriptionList items={hours.items} />
          </div>
        )}
      </ResponsiveGrid>
    </Section>
  );
});
