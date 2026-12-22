import { classes, type ControlProps } from './control.js';
import { DataTable } from './data-table.js';
import { FormField } from './form-field.js';
import { FormGroup } from './form-group.js';
import { SegmentedControl } from './segmented-control.js';
import { Select } from './select.js';

type Choice = { value: string; label: string };
export type PivotDimension<T> = Choice & { group: (item: T) => string };
export type PivotMeasure<T> = Choice & {
  amount?: (item: T) => number;
  format?: (total: number) => string;
};
export type PivotSelection = { row: string; column: string; measure: string };

const defaultLabels = { row: 'Rows', column: 'Columns', measure: 'Values', total: 'Total' };

export type PivotTableProps<T> = Omit<ControlProps<'div'>, 'children'> & {
  caption: string;
  items: readonly T[];
  dimensions: readonly PivotDimension<T>[];
  measures: readonly PivotMeasure<T>[];
  value: PivotSelection;
  onValueChange: (selection: PivotSelection) => void;
  labels?: Partial<typeof defaultLabels>;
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

type PivotResultsProps = {
  caption: string;
  heading: string;
  totalLabel: string;
  summary: ReturnType<typeof summarize>;
  format?: (total: number) => string;
};

function PivotResults(props: PivotResultsProps) {
  const { caption, heading, totalLabel, summary, format = String } = props;
  const { rows, columns, total } = summary;
  const keys = [...columns.keys()];

  function cells(values: Map<string, number>, sum: number) {
    return (
      <>
        {keys.map((key) => (
          <td data-numeric key={key}>
            {format(values.get(key) ?? 0)}
          </td>
        ))}
        <td data-numeric>{format(sum)}</td>
      </>
    );
  }

  return (
    <DataTable caption={caption} stickyRowHeaders stickyColumnHeaders stickyFooter>
      <thead>
        <tr>
          <th scope="col">{heading}</th>
          {keys.map((key) => (
            <th scope="col" data-numeric key={key}>
              {key}
            </th>
          ))}
          <th scope="col" data-numeric>
            {totalLabel}
          </th>
        </tr>
      </thead>
      <tbody>
        {[...rows].map(([name, group]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {cells(group.cells, group.total)}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">{totalLabel}</th>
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
  text: typeof defaultLabels;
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
  labels,
  className,
  ...props
}: PivotTableProps<T>) {
  const text = { ...defaultLabels, ...labels };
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
        heading={row.label}
        totalLabel={text.total}
        summary={summarize(items, row, column, measure)}
        format={measure.format}
      />
    </div>
  );
}
