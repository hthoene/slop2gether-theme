import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type PersonProfileProps = ControlProps<'article'> & {
  name: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  jobTitle: ReactNode;
  portrait?: ReactNode;
  children: ReactNode;
};

export const PersonProfile = forwardRef<HTMLElement, PersonProfileProps>(function PersonProfile(
  { name, headingAs: Heading = 'h3', jobTitle, portrait, children, className, ...props },
  ref,
) {
  return (
    <article {...props} ref={ref} className={classes('s2g-person-profile', className)}>
      <div>
        {portrait}
        <header>
          <Heading>{name}</Heading>
          <p>{jobTitle}</p>
        </header>
        <p>{children}</p>
      </div>
    </article>
  );
});
