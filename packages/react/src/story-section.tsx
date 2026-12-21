import { forwardRef, type ReactNode } from 'react';
import { classes } from './control.js';
import { Section, type SectionProps } from './section.js';

export type StorySectionProps = SectionProps & {
  image: ReactNode;
  caption?: ReactNode;
};

export const StorySection = forwardRef<HTMLElement, StorySectionProps>(function StorySection(
  { image, caption, children, className, ...props },
  ref,
) {
  return (
    <Section {...props} ref={ref} className={classes('s2g-story-section', className)}>
      <figure>
        {image}
        {caption != null && typeof caption !== 'boolean' && caption !== '' && (
          <figcaption>{caption}</figcaption>
        )}
      </figure>
      <div>{children}</div>
    </Section>
  );
});
