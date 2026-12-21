import { useState } from 'react';
import {
  DataTable,
  SortableHeader,
  TableColumnPicker,
  TableSelectionCell,
  type SortDirection,
} from '@slop2gether/react';

const reports = [
  { title: 'Audience', file: 'newsletter-subscribers-2026-03.csv', rows: 12480, size: '1.8 MB' },
  { title: 'Campaigns', file: 'campaign-performance-2026-03.csv', rows: 326, size: '74 KB' },
  { title: 'Clicks', file: 'outbound-link-clicks-2026-03.csv', rows: 5922, size: '680 KB' },
];

const columns = [
  { id: 'file', label: 'File name' },
  { id: 'rows', label: 'Rows' },
  { id: 'size', label: 'Size' },
] as const;

type Column = (typeof columns)[number];
type Sort = { column: 'title' | 'file' | 'rows'; direction: SortDirection };

function sortReports(sort?: Sort) {
  if (!sort) return reports;
  const { column, direction } = sort;
  return [...reports].sort((a, b) => {
    const order = column === 'rows' ? a.rows - b.rows : a[column].localeCompare(b[column]);
    return direction === 'ascending' ? order : -order;
  });
}

type ReportHeadersProps = {
  optional: readonly Column[];
  sort?: Sort;
  onSort: (sort: Sort) => void;
};

function ReportHeaders({ optional, sort, onSort }: ReportHeadersProps) {
  function sorting(column: Sort['column']) {
    return {
      direction: sort?.column === column ? sort.direction : undefined,
      onSortChange: (direction: SortDirection) => onSort({ column, direction }),
    };
  }

  return (
    <>
      <SortableHeader {...sorting('title')}>Report</SortableHeader>
      {optional.map(({ id, label }) =>
        id === 'size' ? (
          <th key={id} scope="col" data-numeric>
            {label}
          </th>
        ) : (
          <SortableHeader key={id} data-numeric={id === 'rows' || undefined} {...sorting(id)}>
            {label}
          </SortableHeader>
        ),
      )}
    </>
  );
}

export function DataTableDemo() {
  const [visible, setVisible] = useState(new Set<Column['id']>(['rows', 'size']));
  const [selectedIds, setSelectedIds] = useState(new Set<string>());
  const selection = { selectedIds, onSelectionChange: setSelectedIds };
  const [sort, setSort] = useState<Sort>();
  const sorted = sortReports(sort);
  const optional = columns.filter(({ id }) => visible.has(id));

  return (
    <div className="field-demo">
      <TableColumnPicker
        label="Optional columns"
        columns={columns}
        visibleColumns={visible}
        onVisibilityChange={(next) => {
          if (sort && sort.column !== 'title' && !next.has(sort.column)) setSort(undefined);
          setVisible(next);
        }}
      />
      <DataTable caption="Recent exports" style={{ '--s2g-table-inset': 'var(--s2g-space-2)' }}>
        <thead>
          <tr>
            <TableSelectionCell
              {...selection}
              visibleIds={sorted.map((report) => report.file)}
              label="Select all visible exports"
            />
            <ReportHeaders optional={optional} sort={sort} onSort={setSort} />
          </tr>
        </thead>
        <tbody>
          {sorted.map(({ title, ...values }) => (
            <tr key={values.file}>
              <TableSelectionCell {...selection} rowId={values.file} label={`Select ${title}`} />
              <th scope="row">{title}</th>
              {optional.map(({ id }) => (
                <td key={id} data-numeric={id !== 'file' || undefined}>
                  {id === 'rows' ? values.rows.toLocaleString('en-US') : values[id]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </DataTable>
    </div>
  );
}
