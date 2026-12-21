import { forwardRef, type ReactNode } from 'react';
import { classes } from './control.js';
import { Section, type SectionProps } from './section.js';

export type PricingOffer = {
  id: string;
  name: string;
  includes: ReactNode;
  price: ReactNode;
};

export type PricingSectionProps = Omit<SectionProps, 'children'> & {
  offers: readonly PricingOffer[];
};

export const PricingSection = forwardRef<HTMLElement, PricingSectionProps>(function PricingSection(
  { offers, className, ...props },
  ref,
) {
  if (!offers.length) return null;

  return (
    <Section {...props} ref={ref} className={classes('s2g-pricing-section', className)}>
      <dl>
        {offers.map(({ id, name, includes, price }) => (
          <div key={id}>
            <dt>{name}</dt>
            <dd>{includes}</dd>
            <dd>{price}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
});
