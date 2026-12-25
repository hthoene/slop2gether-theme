'use client';

import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  type AriaAttributes,
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from 'react';
import {
  connectColumnResize,
  connectStickyTableSections,
} from '@slop2gether/theme/components/data-table.mjs';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const dataTableTexts = {
  alwaysVisibleLabel: 'always visible',
};

export type DataTableProps = Omit<ComponentPropsWithoutRef<'table'>, 'style'> &
  Pick<ControlProps<'div'>, 'style'> & {
    caption: string;
    compact?: boolean;
    stickyColumnHeaders?: boolean;
    stickyFooter?: boolean;
    stickyRowHeaders?: boolean;
    children: ReactNode;
  };

export const DataTable = forwardRef<HTMLTableElement, DataTableProps>(function DataTable(
  {
    caption,
    children,
    className,
    compact,
    stickyColumnHeaders,
    stickyFooter,
    stickyRowHeaders,
    ...props
  },
  ref,
) {
  const captionId = useId();
  const region = useRef<HTMLDivElement>(null);
  const maxHeight = props.style?.['--s2g-table-max-height'];
  const regionStyle: ControlProps<'div'>['style'] =
    maxHeight === undefined ? undefined : { '--s2g-table-max-height': maxHeight };

  useLayoutEffect(() => {
    if (stickyColumnHeaders || stickyFooter) {
      return connectStickyTableSections(region.current!.querySelector('table')!);
    }
  }, [stickyColumnHeaders, stickyFooter]);
  return (
    <div
      className="s2g-table-scroll"
      ref={region}
      style={regionStyle}
      dir={props.dir}
      role="region"
      aria-labelledby={captionId}
      tabIndex={props.role === 'grid' ? -1 : 0}
    >
      <table
        {...props}
        data-compact={compact || undefined}
        data-sticky-column-headers={stickyColumnHeaders || undefined}
        data-sticky-footer={stickyFooter || undefined}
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

export type ColumnResize = {
  label: string;
  width: number;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange: (width: number) => void;
};

function columnSize({ minWidth = 96, maxWidth = 640, width, ...props }: ColumnResize) {
  const max = Math.max(minWidth, maxWidth);
  return {
    ...props,
    minWidth,
    maxWidth: max,
    width: Math.min(max, Math.max(minWidth, Math.round(width))),
  };
}

function isAriaDisabled(props: AriaAttributes) {
  return props['aria-disabled'] === true || props['aria-disabled'] === 'true';
}

function ColumnResizer({
  label,
  width,
  minWidth,
  maxWidth,
  onWidthChange,
  disabled,
}: ColumnResize & { disabled: boolean }) {
  const handle = useRef<HTMLSpanElement>(null);
  const change = useRef(onWidthChange);
  useLayoutEffect(() => {
    change.current = onWidthChange;
  }, [onWidthChange]);
  useLayoutEffect(() => {
    if (!disabled) return connectColumnResize(handle.current!, (next) => change.current(next));
  }, [disabled]);

  return (
    <span
      className="s2g-table-resizer"
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-orientation="vertical"
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={width}
      aria-valuetext={width + ' px'}
      ref={handle}
    />
  );
}

export type TableColumnHeaderProps = Omit<ControlProps<'th'>, 'scope'> & {
  resize?: ColumnResize;
};

export const TableColumnHeader = forwardRef<HTMLTableCellElement, TableColumnHeaderProps>(
  function TableColumnHeader({ resize, children, style, ...props }, ref) {
    const size = resize && columnSize(resize);
    return (
      <th
        {...props}
        scope="col"
        style={size ? { ...style, inlineSize: size.width } : style}
        ref={ref}
      >
        {children}
        {size && <ColumnResizer {...size} disabled={isAriaDisabled(props)} />}
      </th>
    );
  },
);

export type SortDirection = 'ascending' | 'descending';

export const sortableHeaderTexts = {
  ascending: 'Sort ascending',
  descending: 'Sort descending',
  clear: 'Restore original order',
};

export type SortableHeaderProps = Omit<TableColumnHeaderProps, 'aria-sort' | 'children'> & {
  children: ReactNode;
  direction?: SortDirection;
  sortHints?: Partial<typeof sortableHeaderTexts>;
  onSortChange: (direction: SortDirection) => void;
  onSortClear?: () => void;
};

export const SortableHeader = forwardRef<HTMLTableCellElement, SortableHeaderProps>(
  function SortableHeader(
    { children, direction, sortHints, onSortChange, onSortClear, className, ...props },
    ref,
  ) {
    const disabled = isAriaDisabled(props);
    const texts = useTexts('SortableHeader', sortableHeaderTexts, sortHints);
    const nextDirection = direction === 'ascending' ? 'descending' : 'ascending';
    const clear = direction === 'descending' ? onSortClear : undefined;
    const action = clear ? 'clear' : nextDirection;

    function sort() {
      if (clear) clear();
      else onSortChange(nextDirection);
    }

    return (
      <TableColumnHeader
        {...props}
        className={classes('s2g-sortable-header', className)}
        aria-sort={direction}
        ref={ref}
      >
        <button
          type="button"
          aria-disabled={disabled || undefined}
          aria-description={disabled ? undefined : texts[action]}
          onClick={disabled ? undefined : sort}
        >
          {children}
          <span aria-hidden="true" />
        </button>
      </TableColumnHeader>
    );
  },
);

export type TableSelectionCellProps<Id extends string | number> = Omit<
  ControlProps<'td'>,
  'children'
> & {
  label: string;
  selectedIds: ReadonlySet<Id>;
  disabledIds?: ReadonlySet<Id>;
  onSelectionChange: (selection: Set<Id>) => void;
} & ({ visibleIds: readonly Id[]; rowId?: never } | { rowId: Id; visibleIds?: never });

function SelectionCell<Id extends string | number>(
  {
    label,
    selectedIds,
    disabledIds,
    onSelectionChange,
    visibleIds,
    rowId,
    className,
    scope = visibleIds ? 'col' : undefined,
    ...props
  }: TableSelectionCellProps<Id>,
  ref: ForwardedRef<HTMLTableCellElement>,
) {
  const visible = visibleIds !== undefined ? visibleIds : [rowId];
  const ids = visibleIds && disabledIds ? visible.filter((id) => !disabledIds.has(id)) : visible;
  const disabled = !ids.length || (rowId !== undefined && disabledIds?.has(rowId));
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
    <Cell {...props} className={classes('s2g-table-selection', className)} scope={scope} ref={ref}>
      <label>
        <Checkbox
          aria-label={label}
          checked={checked}
          disabled={disabled}
          indeterminate={mixed}
          onChange={(event) => toggle(event.currentTarget.checked)}
        />
      </label>
    </Cell>
  );
}

// forwardRef drops the type parameter that ties the IDs of the props together.
export const TableSelectionCell = forwardRef(SelectionCell) as <Id extends string | number>(
  props: TableSelectionCellProps<Id> & RefAttributes<HTMLTableCellElement>,
) => ReactElement | null;

export type ExpandableTableRowProps<Id extends string | number> = Omit<
  ControlProps<'tr'>,
  'children'
> & {
  rowId: Id;
  label: ReactNode;
  expandedIds: ReadonlySet<Id>;
  onExpansionChange: (expanded: Set<Id>) => void;
  colSpan: number;
  details: ReactNode;
  headingProps?: Omit<ControlProps<'th'>, 'children'>;
  detailsRowProps?: Omit<ControlProps<'tr'>, 'children' | 'hidden'>;
  detailsCellProps?: Omit<ControlProps<'td'>, 'children' | 'colSpan'>;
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
  headingProps,
  detailsRowProps,
  detailsCellProps,
  selectionCell,
  children,
  ...props
}: ExpandableTableRowProps<Id>) {
  const ownHeadingId = useId();
  const ownDetailsId = useId();
  const headingId = headingProps?.id ?? ownHeadingId;
  const detailsId = detailsRowProps?.id ?? ownDetailsId;
  const expanded = expandedIds.has(rowId);
  const disabled = isAriaDisabled(props);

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
        <th
          scope="row"
          {...headingProps}
          className={classes('s2g-table-toggle', headingProps?.className)}
          id={headingId}
        >
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={detailsId}
            aria-disabled={disabled || undefined}
            onClick={disabled ? undefined : toggle}
          >
            {label}
          </button>
        </th>
        {children}
      </tr>
      <tr {...detailsRowProps} id={detailsId} hidden={!expanded}>
        <td
          headers={headingId}
          {...detailsCellProps}
          className={classes('s2g-table-details', detailsCellProps?.className)}
          colSpan={colSpan}
        >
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
  columns: readonly { id: Id; label: string; alwaysVisible?: boolean }[];
  alwaysVisibleLabel?: string;
  allOptionalLabel?: string;
  visibleColumns: ReadonlySet<Id>;
  onVisibilityChange: (columns: Set<Id>) => void;
};

export function TableColumnPicker<Id extends string>({
  label,
  columns,
  alwaysVisibleLabel,
  allOptionalLabel,
  visibleColumns,
  onVisibilityChange,
  className,
  ...props
}: TableColumnPickerProps<Id>) {
  const texts = useTexts('DataTable', dataTableTexts, { alwaysVisibleLabel });
  const optionalIds = columns.filter((column) => !column.alwaysVisible).map(({ id }) => id);
  const allVisible = optionalIds.every((id) => visibleColumns.has(id));
  const mixed = !allVisible && optionalIds.some((id) => visibleColumns.has(id));

  function toggle(ids: readonly Id[], checked: boolean) {
    const next = new Set(visibleColumns);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    for (const column of columns) {
      if (column.alwaysVisible) next.add(column.id);
    }
    onVisibilityChange(next);
  }

  return (
    <fieldset {...props} className={classes('s2g-choice-group s2g-table-columns', className)}>
      <legend>{label}</legend>
      {allOptionalLabel && optionalIds.length > 0 && (
        <label className="s2g-choice">
          <Checkbox
            aria-disabled={props['aria-disabled']}
            checked={allVisible}
            indeterminate={mixed}
            onChange={(event) => toggle(optionalIds, event.currentTarget.checked)}
          />
          {allOptionalLabel}
        </label>
      )}
      {columns.map((column) => (
        <label key={column.id} className="s2g-choice">
          <Checkbox
            aria-disabled={column.alwaysVisible ? undefined : props['aria-disabled']}
            checked={column.alwaysVisible || visibleColumns.has(column.id)}
            disabled={column.alwaysVisible}
            onChange={(event) => toggle([column.id], event.currentTarget.checked)}
          />
          {column.alwaysVisible ? `${column.label} (${texts.alwaysVisibleLabel})` : column.label}
        </label>
      ))}
    </fieldset>
  );
}
