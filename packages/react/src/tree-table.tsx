'use client';

import { forwardRef, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Checkbox } from './checkbox.js';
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
    selection?: {
      selectedLeafIds: ReadonlySet<string>;
      onSelectionChange: (selectedLeafIds: Set<string>) => void;
      summary?: Pick<TreeTableItem, 'label' | 'cells'>;
    };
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

function treeSelection(
  items: readonly TreeTableItem[],
  { selectedLeafIds, onSelectionChange }: NonNullable<TreeTableProps['selection']>,
) {
  const states = new Map<string, boolean | 'mixed'>();

  function collect(item: TreeTableItem): boolean | 'mixed' {
    let state: boolean | 'mixed' = selectedLeafIds.has(item.id);
    if (item.children?.length) {
      const children = item.children.map(collect);
      state = children.every((child) => child === children[0]) ? children[0] : 'mixed';
    }
    states.set(item.id, state);
    return state;
  }
  items.forEach(collect);

  function toggle(item: TreeTableItem) {
    const next = new Set(selectedLeafIds);
    const clear = states.get(item.id) === true;
    function update(row: TreeTableItem) {
      if (row.children?.length) row.children.forEach(update);
      else if (clear) next.delete(row.id);
      else next.add(row.id);
    }
    update(item);
    onSelectionChange(next);
  }

  return { states, toggle };
}

type RowProps = {
  selection?: ReturnType<typeof treeSelection>;
  sort?: Sort;
  item: TreeTableItem;
  columns: readonly TreeTableColumn[];
  tableId: string;
  ancestors: string[];
  expansion: Pick<ReturnType<typeof useTreeExpansion>, 'expanded' | 'toggle'>;
  disabled: boolean;
};

function Row({ item, ancestors, ...props }: RowProps) {
  const { columns, tableId, expansion, disabled, selection } = props;
  const checked = selection?.states.get(item.id);
  const heading = useId();
  const path = [...ancestors, heading];
  const children = item.children ?? [];
  const branch = children.length > 0;
  const open = branch && expansion.expanded.has(item.id);
  const style: ControlProps<'tr'>['style'] = { '--s2g-tree-depth': ancestors.length };
  return (
    <>
      <tr style={style}>
        {selection && (
          <td className="s2g-table-selection">
            <label>
              <Checkbox
                aria-label={item.label}
                checked={checked === true}
                indeterminate={checked === 'mixed'}
                disabled={disabled}
                onChange={() => selection.toggle(item)}
              />
            </label>
          </td>
        )}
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
    selection,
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
  const rowProps = {
    columns,
    tableId,
    expansion,
    disabled,
    sort: activeSort,
    selection: selection && treeSelection(items, selection),
  };
  const summary = selection?.summary;

  function header(column?: TreeTableColumn, index?: number) {
    const key = column?.id ?? null;
    const label = column?.label ?? rowHeading;
    const sortable = column ? column.sortable : sortableRowHeading;
    const attributes = {
      colSpan: !column && selection ? 2 : undefined,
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
      {summary && (
        <tfoot aria-live="polite" aria-atomic="true">
          <tr>
            <th scope="row" colSpan={2}>
              {summary.label}
            </th>
            {columns.map(({ id, numeric }) => (
              <td key={id} data-numeric={numeric || undefined}>
                {summary.cells[id]}
              </td>
            ))}
          </tr>
        </tfoot>
      )}
    </DataTable>
  );
});
