import { forwardRef } from 'react';
import { classes } from './control.js';
import { DescriptionList } from './description-list.js';
import { Section, type SectionProps } from './section.js';

export type ProductSpecification = {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
};

export type ProductSpecificationGroup = {
  id: string;
  heading: string;
  items: readonly ProductSpecification[];
};

const groupHeadings = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h6' } as const;

export type ProductSpecificationsProps = Omit<SectionProps, 'children' | 'headingAs'> & {
  headingAs?: keyof typeof groupHeadings;
  groups: readonly ProductSpecificationGroup[];
};

function specificationItem({ id, label, value, unit }: ProductSpecification) {
  return {
    id,
    label,
    value: unit ? <bdi>{`${value}\u00a0${unit}`}</bdi> : value,
  };
}

export const ProductSpecifications = forwardRef<HTMLElement, ProductSpecificationsProps>(
  function ProductSpecifications({ groups, headingAs = 'h2', className, ...props }, ref) {
    const populated = groups.filter((group) => group.items.length);
    if (!populated.length) return null;
    const GroupHeading = groupHeadings[headingAs];

    return (
      <Section
        {...props}
        headingAs={headingAs}
        className={classes('s2g-product-specifications', className)}
        ref={ref}
      >
        {populated.map(({ id, heading, items }) => (
          <div key={id}>
            <GroupHeading>{heading}</GroupHeading>
            <DescriptionList items={items.map(specificationItem)} />
          </div>
        ))}
      </Section>
    );
  },
);
