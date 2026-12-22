import { forwardRef, useId, type KeyboardEvent, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { DataTable, type DataTableProps } from './data-table.js';
import { useTreeExpansion, type TreeExpansionOptions } from './tree-expansion.js';

export type TreeTableItem = {
  id: string;
  label: string;
  cells: Readonly<Record<string, ReactNode>>;
  children?: readonly TreeTableItem[];
};

export type TreeTableColumn = {
  id: string;
  label: string;
  numeric?: boolean;
};

export type TreeTableProps = Omit<
  DataTableProps,
  'children' | 'compact' | 'stickyFooter' | 'stickyRowHeaders'
> &
  Pick<TreeExpansionOptions, 'defaultExpandedIds' | 'expandedIds' | 'onExpansionChange'> & {
    rowHeading: string;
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

type RowProps = {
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
  const branch = !!item.children?.length;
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
        item.children?.map((child) => (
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
  const rowProps = { columns, tableId, expansion, disabled };
  return (
    <DataTable {...props} compact className={classes('s2g-tree-table', className)} ref={ref}>
      <thead>
        <tr>
          <th scope="col" id={tableId}>
            {rowHeading}
          </th>
          {columns.map(({ id, label, numeric }, index) => (
            <th key={id} scope="col" id={`${tableId}-${index}`} data-numeric={numeric || undefined}>
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <Row key={item.id} item={item} ancestors={[]} {...rowProps} />
        ))}
      </tbody>
    </DataTable>
  );
});
