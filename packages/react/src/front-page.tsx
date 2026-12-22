import { Children, forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type FrontPageProps = Omit<ControlProps<'div'>, 'children'> & {
  /** The one story that matters most today. */
  lead: ReactNode;
  /** One to three stories beside the lead. */
  second?: ReactNode;
  /** Everything else, in order. Each child becomes a column. */
  more?: ReactNode;
};

export const FrontPage = forwardRef<HTMLDivElement, FrontPageProps>(function FrontPage(
  { lead, second, more, className, ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={classes('s2g-front-page', className)}>
      <div>
        <div className="s2g-front-page-lead">{lead}</div>
        {Children.toArray(second).length > 0 && (
          <div className="s2g-front-page-second">{second}</div>
        )}
        {Children.toArray(more).length > 0 && <div className="s2g-front-page-more">{more}</div>}
      </div>
    </div>
  );
});
