import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type CardProps = ControlProps<'div'> & {
  heading: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  children: ReactNode;
  actions?: ReactNode;
};

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { heading, headingAs: Heading = 'h2', children, actions, className, ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={classes('s2g-card', className)}>
      <Heading className="s2g-card-title">{heading}</Heading>
      <div className="s2g-card-body">{children}</div>
      {actions && <div className="s2g-card-actions">{actions}</div>}
    </div>
  );
});
