import { forwardRef, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import {
  DataTable,
  SortableHeader,
  TableColumnHeader,
  type DataTableProps,
  type SortableHeaderProps,
  type SortDirection,
} from './data-table.js';
import { useTreeExpansion, type TreeExpansionOptions } from './tree-expansion.js';

export type TreeTableItem = {
  id: string;
  label: string;
  cells: Readonly<Record<string, ReactNode>>;
  sortValues?: Readonly<Record<string, string | number>>;
  children?: readonly TreeTableItem[];
};

export type TreeTableColumn = {
  id: string;
  label: string;
  numeric?: boolean;
  sortable?: boolean;
};

export type TreeTableProps = Omit<
  DataTableProps,
  'children' | 'compact' | 'stickyFooter' | 'stickyRowHeaders'
> &
  Pick<TreeExpansionOptions, 'defaultExpandedIds' | 'expandedIds' | 'onExpansionChange'> & {
    rowHeading: string;
    sortableRowHeading?: boolean;
    sortHints?: SortableHeaderProps['sortHints'];
    columns: readonly TreeTableColumn[];
    items: readonly TreeTableItem[];
  };

function navigate(event: KeyboardEvent<HTMLButtonElement>, parent?: string) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return;
  const button = event.currentTarget;
  const rtl = getComputedStyle(button).direction === 'rtl';
  const open = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
  const close = event.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
  if (open || close) {
    event.preventDefault();
    if (open !== (button.ariaExpanded === 'true')) button.click();
    else if (close && parent)
      button.ownerDocument.getElementById(parent)?.querySelector('button')?.focus();
    return;
  }
  if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const buttons = Array.from(
    button.closest('tbody')!.querySelectorAll<HTMLButtonElement>(':scope > tr > th > button'),
  );
  const index = buttons.indexOf(button);
  if (event.key === 'Home') buttons[0]?.focus();
  if (event.key === 'End') buttons.at(-1)?.focus();
  if (event.key === 'ArrowUp') buttons[index - 1]?.focus();
  if (event.key === 'ArrowDown') buttons[index + 1]?.focus();
}

type Sort = { column: string | null; direction: SortDirection };

function sortValue(item: TreeTableItem, column: string | null) {
  if (column === null) return item.label;
  const value = item.sortValues?.[column] ?? item.cells[column];
  return typeof value === 'string' || typeof value === 'number' ? value : '';
}

function siblings(items: readonly TreeTableItem[], sort?: Sort) {
  if (!sort || items.length < 2) return items;
  return [...items].sort((a, b) => {
    const left = sortValue(a, sort.column);
    const right = sortValue(b, sort.column);
    const comparison =
      typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right));
    return sort.direction === 'ascending' ? comparison : -comparison;
  });
}

type RowProps = {
  sort?: Sort;
  item: TreeTableItem;
  columns: readonly TreeTableColumn[];
  tableId: string;
  ancestors: string[];
  expansion: Pick<ReturnType<typeof useTreeExpansion>, 'expanded' | 'toggle'>;
  disabled: boolean;
};

function Row({ item, ancestors, ...props }: RowProps) {
  const { columns, tableId, expansion, disabled } = props;
  const heading = useId();
  const path = [...ancestors, heading];
  const children = item.children ?? [];
  const branch = children.length > 0;
  const open = branch && expansion.expanded.has(item.id);
  const style: ControlProps<'tr'>['style'] = { '--s2g-tree-depth': ancestors.length };
  return (
    <>
      <tr style={style}>
        <th
          scope="row"
          id={heading}
          headers={[tableId, ...ancestors].join(' ')}
          className={branch ? 's2g-table-toggle' : undefined}
        >
          {branch ? (
            <button
              type="button"
              aria-expanded={open}
              aria-disabled={disabled || undefined}
              onKeyDown={(event) => navigate(event, ancestors.at(-1))}
              onClick={disabled ? undefined : () => expansion.toggle(item.id)}
            >
              {item.label}
            </button>
          ) : (
            <span>{item.label}</span>
          )}
        </th>
        {columns.map(({ id, numeric }, index) => (
          <td
            key={id}
            data-numeric={numeric || undefined}
            headers={`${tableId}-${index} ${path.join(' ')}`}
          >
            {item.cells[id]}
          </td>
        ))}
      </tr>
      {open &&
        siblings(children, props.sort).map((child) => (
          <Row key={child.id} item={child} ancestors={path} {...props} />
        ))}
    </>
  );
}

export const TreeTable = forwardRef<HTMLTableElement, TreeTableProps>(function TreeTable(
  {
    className,
    items,
    columns,
    rowHeading,
    sortableRowHeading,
    sortHints,
    defaultExpandedIds,
    expandedIds,
    onExpansionChange,
    ...props
  },
  ref,
) {
  const tableId = useId();
  const disabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const expansion = useTreeExpansion({
    items,
    defaultExpandedIds,
    expandedIds,
    onExpansionChange,
    disabled,
  });
  const [sort, setSort] = useState<Sort>();
  const canSort =
    sort?.column === null
      ? sortableRowHeading
      : columns.some(({ id, sortable }) => id === sort?.column && sortable);
  const activeSort = canSort ? sort : undefined;
  const rowProps = { columns, tableId, expansion, disabled, sort: activeSort };

  function header(column?: TreeTableColumn, index?: number) {
    const key = column?.id ?? null;
    const label = column?.label ?? rowHeading;
    const sortable = column ? column.sortable : sortableRowHeading;
    const attributes = {
      id: column ? `${tableId}-${index}` : tableId,
      'data-numeric': column?.numeric || undefined,
    };
    return sortable ? (
      <SortableHeader
        key={key}
        {...attributes}
        aria-disabled={disabled || undefined}
        direction={activeSort?.column === key ? activeSort.direction : undefined}
        sortHints={sortHints}
        onSortChange={(direction) => setSort({ column: key, direction })}
      >
        {label}
      </SortableHeader>
    ) : (
      <TableColumnHeader key={key} {...attributes}>
        {label}
      </TableColumnHeader>
    );
  }

  return (
    <DataTable {...props} compact className={classes('s2g-tree-table', className)} ref={ref}>
      <thead>
        <tr>
          {header()}
          {columns.map(header)}
        </tr>
      </thead>
      <tbody>
        {siblings(items, activeSort).map((item) => (
          <Row key={item.id} item={item} ancestors={[]} {...rowProps} />
        ))}
      </tbody>
    </DataTable>
  );
});
