import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type ResultRowProps = Omit<ControlProps<'li'>, 'children' | 'title'> & {
  title: ReactElement;
  description: ReactNode;
  metadata?: ReactNode;
  action?: ReactElement;
};

export const ResultRow = forwardRef<HTMLLIElement, ResultRowProps>(function ResultRow(
  { title, description, metadata, action, className, ...props },
  ref,
) {
  return (
    <li {...props} ref={ref} className={classes('s2g-result-row', className)}>
      <div className="s2g-result-row-header">
        <div className="s2g-result-row-title">{title}</div>
        {action}
      </div>
      <div>{description}</div>
      {metadata != null && <div className="s2g-result-row-meta">{metadata}</div>}
    </li>
  );
});
