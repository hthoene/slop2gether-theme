import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type HeroProps = Omit<ControlProps<'section'>, 'children'> & {
  heading: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  description?: ReactNode;
  actions?: ReactNode;
  media?: ReactNode;
};

export const Hero = forwardRef<HTMLElement, HeroProps>(function Hero(
  { heading, headingAs: Heading = 'h1', description, actions, media, className, ...props },
  ref,
) {
  return (
    <section {...props} ref={ref} className={classes('s2g-hero', className)}>
      <div className="s2g-hero-content">
        <Heading className="s2g-hero-title">{heading}</Heading>
        {description && <p className="s2g-hero-description">{description}</p>}
        {actions && <div className="s2g-hero-actions">{actions}</div>}
      </div>
      {media && <div className="s2g-hero-media">{media}</div>}
    </section>
  );
});
