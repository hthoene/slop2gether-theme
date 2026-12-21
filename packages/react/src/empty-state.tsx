import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type EmptyStateProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'style'> &
  Pick<ControlProps<'button'>, 'style'> & {
    heading: string;
    headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
    description: ReactNode;
    compact?: boolean;
    icon?: ReactNode;
    action?: ReactNode;
  };

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { heading, headingAs: Heading = 'h2', description, compact, icon, action, className, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      data-compact={compact || undefined}
      className={classes('s2g-empty-state', className)}
    >
      {icon && (
        <span className="s2g-empty-state-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <Heading className="s2g-empty-state-title">{heading}</Heading>
      <p className="s2g-empty-state-description">{description}</p>
      {action && <div className="s2g-empty-state-action">{action}</div>}
    </div>
  );
});
