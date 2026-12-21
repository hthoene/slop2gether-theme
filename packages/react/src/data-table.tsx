import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';

export type DataTableProps = Omit<ComponentPropsWithoutRef<'table'>, 'style'> &
  Pick<ControlProps<'div'>, 'style'> & {
    caption: string;
    stickyRowHeaders?: boolean;
    children: ReactNode;
  };

export const DataTable = forwardRef<HTMLTableElement, DataTableProps>(function DataTable(
  { caption, children, className, stickyRowHeaders, ...props },
  ref,
) {
  const captionId = useId();
  return (
    <div
      className="s2g-table-scroll"
      dir={props.dir}
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
    >
      <table
        {...props}
        data-sticky-row-headers={stickyRowHeaders || undefined}
        className={classes('s2g-data-table', className)}
        ref={ref}
      >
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

export type TableSelectionCellProps<Id extends string | number> = {
  label: string;
  selectedIds: ReadonlySet<Id>;
  onSelectionChange: (selection: Set<Id>) => void;
} & ({ visibleIds: readonly Id[]; rowId?: never } | { rowId: Id; visibleIds?: never });

export function TableSelectionCell<Id extends string | number>({
  label,
  selectedIds,
  onSelectionChange,
  visibleIds,
  rowId,
}: TableSelectionCellProps<Id>) {
  const ids = visibleIds !== undefined ? visibleIds : [rowId];
  const checked = ids.length > 0 && ids.every((id) => selectedIds.has(id));
  const mixed = !checked && ids.some((id) => selectedIds.has(id));
  const Cell = visibleIds ? 'th' : 'td';

  function toggle(select: boolean) {
    const next = new Set(selectedIds);
    for (const id of ids) {
      if (select) next.add(id);
      else next.delete(id);
    }
    onSelectionChange(next);
  }

  return (
    <Cell className="s2g-table-selection" scope={visibleIds ? 'col' : undefined}>
      <label>
        <Checkbox
          aria-label={label}
          checked={checked}
          disabled={!ids.length}
          indeterminate={mixed}
          onChange={(event) => toggle(event.currentTarget.checked)}
        />
      </label>
    </Cell>
  );
}

export type ExpandableTableRowProps<Id extends string | number> = Omit<
  ControlProps<'tr'>,
  'children'
> & {
  rowId: Id;
  label: string;
  expandedIds: ReadonlySet<Id>;
  onExpansionChange: (expanded: Set<Id>) => void;
  colSpan: number;
  details: ReactNode;
  selectionCell?: ReactNode;
  children?: ReactNode;
};

export function ExpandableTableRow<Id extends string | number>({
  rowId,
  label,
  expandedIds,
  onExpansionChange,
  colSpan,
  details,
  selectionCell,
  children,
  ...props
}: ExpandableTableRowProps<Id>) {
  const headingId = useId();
  const detailsId = useId();
  const expanded = expandedIds.has(rowId);

  function toggle() {
    const next = new Set(expandedIds);
    if (expanded) next.delete(rowId);
    else next.add(rowId);
    onExpansionChange(next);
  }

  return (
    <>
      <tr {...props}>
        {selectionCell}
        <th className="s2g-table-toggle" scope="row" id={headingId}>
          <button type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={toggle}>
            {label}
          </button>
        </th>
        {children}
      </tr>
      <tr id={detailsId} hidden={!expanded}>
        <td className="s2g-table-details" headers={headingId} colSpan={colSpan}>
          <div>{details}</div>
        </td>
      </tr>
    </>
  );
}

export type TableColumnPickerProps<Id extends string> = Omit<
  ControlProps<'fieldset'>,
  'children'
> & {
  label: string;
  columns: readonly { id: Id; label: string }[];
  visibleColumns: ReadonlySet<Id>;
  onVisibilityChange: (columns: Set<Id>) => void;
};

export function TableColumnPicker<Id extends string>({
  label,
  columns,
  visibleColumns,
  onVisibilityChange,
  className,
  ...props
}: TableColumnPickerProps<Id>) {
  function toggle(id: Id, checked: boolean) {
    const next = new Set(visibleColumns);
    if (checked) next.add(id);
    else next.delete(id);
    onVisibilityChange(next);
  }

  return (
    <fieldset {...props} className={classes('s2g-choice-group s2g-table-columns', className)}>
      <legend>{label}</legend>
      {columns.map((column) => (
        <label key={column.id} className="s2g-choice">
          <Checkbox
            checked={visibleColumns.has(column.id)}
            onChange={(event) => toggle(column.id, event.currentTarget.checked)}
          />
          {column.label}
        </label>
      ))}
    </fieldset>
  );
}
