import { forwardRef } from 'react';
import { Accordion, type AccordionItem } from './accordion.js';
import { classes } from './control.js';
import { Section, type SectionProps } from './section.js';

export type FaqSectionProps = Omit<SectionProps, 'children' | 'heading'> & {
  heading: string;
  items: readonly AccordionItem[];
};

export const FaqSection = forwardRef<HTMLElement, FaqSectionProps>(function FaqSection(
  { heading, items, className, ...props },
  ref,
) {
  if (!items.length) return null;

  return (
    <Section
      {...props}
      ref={ref}
      className={classes('s2g-faq-section', className)}
      heading={heading}
    >
      <Accordion label={heading} items={items} multiple />
    </Section>
  );
});
