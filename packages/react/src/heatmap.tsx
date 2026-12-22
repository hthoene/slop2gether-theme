import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { DataTable } from './data-table.js';

type Band = { from: number; label: string };
export type HeatmapRow = { label: string; values: readonly (number | null | 'closed')[] };
export type HeatmapProps = Omit<ControlProps<'div'>, 'children'> & {
  caption: string;
  rowHeading: string;
  columns: readonly string[];
  rows: readonly HeatmapRow[];
  scale: readonly [Band, Band, Band, Band];
  format?: (value: number) => string;
  closedLabel?: string;
  missingLabel?: string;
};

function renderRows(
  {
    rows,
    columns,
    scale,
    format = String,
  }: Pick<HeatmapProps, 'rows' | 'columns' | 'scale' | 'format'>,
  closedLabel: string,
  missingLabel: string,
) {
  let hasClosed = false;
  let hasMissing = false;

  function cell(value: HeatmapRow['values'][number] | undefined, column: string) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      const closed = value === 'closed';
      hasClosed ||= closed;
      hasMissing ||= !closed;
      return (
        <td key={column} aria-label={closed ? closedLabel : missingLabel}>
          {closed ? '×' : '—'}
        </td>
      );
    }
    const level = scale.reduce((current, band, i) => (value >= band.from ? i : current), 0);
    return (
      <td key={column} data-level={level}>
        {format(value)}
      </td>
    );
  }

  const body = (
    <tbody>
      {rows.map(({ label, values }) => (
        <tr key={label}>
          <th scope="row">{label}</th>
          {columns.map((column, index) => cell(values[index], column))}
        </tr>
      ))}
    </tbody>
  );
  return { body, hasClosed, hasMissing };
}

export const Heatmap = forwardRef<HTMLDivElement, HeatmapProps>(function Heatmap(input, ref) {
  const {
    caption,
    rowHeading,
    columns,
    rows,
    scale,
    format,
    closedLabel = 'Closed',
    missingLabel = 'No reading',
    className,
    ...props
  } = input;
  const { body, hasClosed, hasMissing } = renderRows(
    { rows, columns, scale, format },
    closedLabel,
    missingLabel,
  );

  return (
    <div {...props} className={classes('s2g-heatmap', className)} ref={ref}>
      <DataTable caption={caption} compact stickyRowHeaders stickyColumnHeaders>
        <thead>
          <tr>
            <th scope="col">{rowHeading}</th>
            {columns.map((column) => (
              <th scope="col" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        {body}
      </DataTable>
      <ul className="s2g-heatmap-key">
        {scale.map(({ from, label }, index) => (
          <li key={from} data-level={index}>
            {label}
          </li>
        ))}
        {hasClosed && <li>× {closedLabel}</li>}
        {hasMissing && <li>— {missingLabel}</li>}
      </ul>
    </div>
  );
});
