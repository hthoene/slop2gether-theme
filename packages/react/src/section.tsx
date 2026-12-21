import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type SectionProps = ControlProps<'section'> & {
  heading: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  intro?: ReactNode;
  children: ReactNode;
};

export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  { heading, headingAs: Heading = 'h2', intro, children, className, ...props },
  ref,
) {
  return (
    <section {...props} ref={ref} className={classes('s2g-section', className)}>
      <header>
        <Heading className="s2g-section-title">{heading}</Heading>
        {intro != null && typeof intro !== 'boolean' && intro !== '' && (
          <p className="s2g-section-intro">{intro}</p>
        )}
      </header>
      <div>{children}</div>
    </section>
  );
});
