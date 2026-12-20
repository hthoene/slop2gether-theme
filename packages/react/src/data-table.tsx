import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type DataTableProps = Omit<ComponentPropsWithoutRef<'table'>, 'style'> &
  Pick<ControlProps<'div'>, 'style'> & {
    caption: string;
    children: ReactNode;
  };

export const DataTable = forwardRef<HTMLTableElement, DataTableProps>(function DataTable(
  { caption, children, className, ...props },
  ref,
) {
  const captionId = useId();
  return (
    <div className="s2g-table-scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
      <table {...props} className={classes('s2g-data-table', className)} ref={ref}>
        <caption id={captionId}>{caption}</caption>
        {children}
      </table>
    </div>
  );
});
