import { forwardRef, type ReactNode } from 'react';
import { classes } from './control.js';
import { Section, type SectionProps } from './section.js';

export type FeatureSectionItem = {
  id: string;
  name: string;
  description: ReactNode;
  media?: ReactNode;
};

export type FeatureSectionProps = Omit<SectionProps, 'children'> & {
  items: readonly FeatureSectionItem[];
};

export const FeatureSection = forwardRef<HTMLElement, FeatureSectionProps>(function FeatureSection(
  { items, className, ...props },
  ref,
) {
  if (!items.length) return null;

  return (
    <Section {...props} ref={ref} className={classes('s2g-feature-section', className)}>
      <dl>
        {items.map(({ id, name, description, media }) => (
          <div key={id}>
            <dt>{name}</dt>
            <dd>{description}</dd>
            {media != null && typeof media !== 'boolean' && media !== '' && (
              <dd className="s2g-feature-media">{media}</dd>
            )}
          </div>
        ))}
      </dl>
    </Section>
  );
});
