'use client';

import { classes, type ControlProps } from './control.js';
import { DataTable } from './data-table.js';
import { FormField } from './form-field.js';
import { FormGroup } from './form-group.js';
import { SegmentedControl } from './segmented-control.js';
import { Select } from './select.js';
import { useTexts } from './language.js';

type Choice = { value: string; label: string };
export type PivotDimension<T> = Choice & { group: (item: T) => string };
export type PivotMeasure<T> = Choice & {
  amount?: (item: T) => number;
  format?: (total: number) => string;
};
export type PivotSelection = { row: string; column: string; measure: string };

export type PivotCell<T> = {
  row: string | undefined;
  column: string | undefined;
  measure: string;
  total: number;
  items: readonly T[];
};

export const pivotTableTexts = {
  row: 'Rows',
  column: 'Columns',
  measure: 'Values',
  total: 'Total',
  details: 'Show details',
};

export type PivotTableProps<T> = Omit<ControlProps<'div'>, 'children'> & {
  caption: string;
  items: readonly T[];
  dimensions: readonly PivotDimension<T>[];
  measures: readonly PivotMeasure<T>[];
  value: PivotSelection;
  onValueChange: (selection: PivotSelection) => void;
  onCellSelect?: (cell: PivotCell<T>) => void;
  labels?: Partial<typeof pivotTableTexts>;
};

function summarize<T>(
  items: readonly T[],
  row: PivotDimension<T>,
  column: PivotDimension<T>,
  measure: PivotMeasure<T>,
) {
  const rows = new Map<string, { cells: Map<string, number>; total: number }>();
  const columns = new Map<string, number>();
  let total = 0;
  for (const item of items) {
    const name = row.group(item);
    const key = column.group(item);
    const amount = measure.amount ? measure.amount(item) : 1;
    let group = rows.get(name);
    if (!group) {
      group = { cells: new Map(), total: 0 };
      rows.set(name, group);
    }
    group.cells.set(key, (group.cells.get(key) ?? 0) + amount);
    group.total += amount;
    columns.set(key, (columns.get(key) ?? 0) + amount);
    total += amount;
  }
  return { rows, columns, total };
}

type PivotResultsProps<T> = Pick<PivotTableProps<T>, 'caption' | 'items' | 'onCellSelect'> & {
  row: PivotDimension<T>;
  column: PivotDimension<T>;
  measure: PivotMeasure<T>;
  text: typeof pivotTableTexts;
};

function renderValue<T>(
  props: PivotResultsProps<T>,
  amount: number | undefined,
  name?: string,
  key?: string,
) {
  const { items, row, column, measure, text, onCellSelect } = props;
  const format = measure.format ?? String;
  const value = format(amount ?? 0);
  if (!onCellSelect || amount === undefined || !items.length) return value;
  const label = [
    text.details,
    row.label + ' ' + (name ?? text.total),
    column.label + ' ' + (key ?? text.total),
    value + ' ' + measure.label,
  ].join(', ');

  return (
    <button
      type="button"
      className="s2g-pivot-value"
      aria-label={label}
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        onCellSelect({
          row: name,
          column: key,
          measure: measure.value,
          total: amount,
          items: items.filter(
            (item) =>
              (name === undefined || row.group(item) === name) &&
              (key === undefined || column.group(item) === key),
          ),
        });
      }}
    >
      {value}
    </button>
  );
}

function PivotResults<T>(props: PivotResultsProps<T>) {
  const { caption, items, row, column, measure, text } = props;
  const { rows, columns, total } = summarize(items, row, column, measure);
  const keys = [...columns.keys()];

  function cells(values: Map<string, number>, sum: number, name?: string) {
    return (
      <>
        {keys.map((key) => (
          <td data-numeric key={key}>
            {renderValue(props, values.get(key), name, key)}
          </td>
        ))}
        <td data-numeric>{renderValue(props, sum, name)}</td>
      </>
    );
  }

  return (
    <DataTable caption={caption} stickyRowHeaders stickyColumnHeaders stickyFooter>
      <thead>
        <tr>
          <th scope="col">{row.label}</th>
          {keys.map((key) => (
            <th scope="col" data-numeric key={key}>
              {key}
            </th>
          ))}
          <th scope="col" data-numeric>
            {text.total}
          </th>
        </tr>
      </thead>
      <tbody>
        {[...rows].map(([name, group]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {cells(group.cells, group.total, name)}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">{text.total}</th>
          {cells(columns, total)}
        </tr>
      </tfoot>
    </DataTable>
  );
}

type PivotControlsProps<T> = Pick<
  PivotTableProps<T>,
  'dimensions' | 'measures' | 'value' | 'onValueChange'
> & {
  text: typeof pivotTableTexts;
};

function PivotControls<T>({
  dimensions,
  measures,
  value,
  onValueChange,
  text,
}: PivotControlsProps<T>) {
  function changeAxis(axis: 'row' | 'column', next: string) {
    const other = axis === 'row' ? 'column' : 'row';
    onValueChange({
      ...value,
      [axis]: next,
      [other]: next === value[other] ? value[axis] : value[other],
    });
  }

  return (
    <div className="s2g-pivot-controls">
      {(['row', 'column'] as const).map((axis) => (
        <FormField key={axis} label={text[axis]}>
          <Select
            value={value[axis]}
            onChange={(event) => changeAxis(axis, event.currentTarget.value)}
          >
            {dimensions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </FormField>
      ))}
      <FormGroup legend={text.measure}>
        <SegmentedControl
          label={text.measure}
          items={measures}
          value={value.measure}
          onValueChange={(measure) => onValueChange({ ...value, measure })}
        />
      </FormGroup>
    </div>
  );
}

export function PivotTable<T>({
  items,
  dimensions,
  measures,
  value,
  onValueChange,
  caption,
  onCellSelect,
  labels,
  className,
  ...props
}: PivotTableProps<T>) {
  const text = useTexts('PivotTable', pivotTableTexts, labels);
  const row = dimensions.find((item) => item.value === value.row);
  const column = dimensions.find((item) => item.value === value.column);
  const measure = measures.find((item) => item.value === value.measure);
  if (!row || !column || row === column || !measure) {
    throw new Error('Choose two distinct pivot dimensions and an available measure.');
  }

  return (
    <div {...props} className={classes('s2g-pivot-table', className)}>
      <PivotControls
        dimensions={dimensions}
        measures={measures}
        value={value}
        onValueChange={onValueChange}
        text={text}
      />
      <PivotResults
        caption={`${caption} · ${measure.label}`}
        items={items}
        row={row}
        column={column}
        measure={measure}
        text={text}
        onCellSelect={onCellSelect}
      />
    </div>
  );
}
