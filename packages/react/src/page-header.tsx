import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type PageHeaderProps = Omit<ControlProps<'header'>, 'children'> & {
  heading: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  description?: ReactNode;
  actions?: ReactNode;
};

export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  { heading, headingAs: Heading = 'h1', description, actions, className, ...props },
  ref,
) {
  return (
    <header {...props} ref={ref} className={classes('s2g-page-header', className)}>
      <div className="s2g-page-header-content">
        <Heading className="s2g-page-header-title">{heading}</Heading>
        {description && <p className="s2g-page-header-description">{description}</p>}
      </div>
      {actions && <div className="s2g-page-header-actions">{actions}</div>}
    </header>
  );
});
