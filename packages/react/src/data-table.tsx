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

export type SortDirection = 'ascending' | 'descending';

export type SortableHeaderProps = Omit<ControlProps<'th'>, 'aria-sort' | 'scope' | 'children'> & {
  children: ReactNode;
  direction?: SortDirection;
  onSortChange: (direction: SortDirection) => void;
};

export const SortableHeader = forwardRef<HTMLTableCellElement, SortableHeaderProps>(
  function SortableHeader({ children, direction, onSortChange, className, ...props }, ref) {
    return (
      <th
        {...props}
        className={classes('s2g-sortable-header', className)}
        scope="col"
        aria-sort={direction}
        ref={ref}
      >
        <button
          type="button"
          onClick={() => onSortChange(direction === 'ascending' ? 'descending' : 'ascending')}
        >
          {children}
          <span aria-hidden="true" />
        </button>
      </th>
    );
  },
);
