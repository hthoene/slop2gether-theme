import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { PricingSection, type PricingSectionProps } from './pricing-section.js';

export type OfferGroup = Pick<PricingSectionProps, 'heading' | 'intro' | 'offers'> & {
  id: string;
};

export type OfferListProps = Omit<ControlProps<'div'>, 'children'> & {
  groups: readonly OfferGroup[];
  headingAs?: PricingSectionProps['headingAs'];
};

export const OfferList = forwardRef<HTMLDivElement, OfferListProps>(function OfferList(
  { groups, headingAs, className, ...props },
  ref,
) {
  if (!groups.some((group) => group.offers.length)) return null;

  return (
    <div {...props} ref={ref} className={classes('s2g-offer-list', className)}>
      {groups.map(({ id, heading, intro, offers }) => (
        <PricingSection
          key={id}
          heading={heading}
          headingAs={headingAs}
          intro={intro}
          offers={offers}
        />
      ))}
    </div>
  );
});
