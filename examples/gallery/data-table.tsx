import { useState } from 'react';
import {
  Checkbox,
  DataTable,
  SortableHeader,
  TableSelectionCell,
  type SortDirection,
} from '@slop2gether/react';

const reports = [
  { title: 'Audience', file: 'newsletter-subscribers-2026-03.csv', rows: 12480, size: '1.8 MB' },
  { title: 'Campaigns', file: 'campaign-performance-2026-03.csv', rows: 326, size: '74 KB' },
  { title: 'Clicks', file: 'outbound-link-clicks-2026-03.csv', rows: 5922, size: '680 KB' },
];

type Sort = { column: 'report' | 'rows'; direction: SortDirection };

export function DataTableDemo() {
  const [files, setFiles] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set<string>());
  const selection = { selectedIds, onSelectionChange: setSelectedIds };
  const [sort, setSort] = useState<Sort>();
  const label = files ? 'file' : 'title';
  const sorted = [...reports].sort((a, b) => {
    if (!sort) return 0;
    const order = sort.column === 'rows' ? a.rows - b.rows : a[label].localeCompare(b[label]);
    return sort.direction === 'ascending' ? order : -order;
  });

  return (
    <div className="field-demo">
      <label className="s2g-choice">
        <Checkbox checked={files} onChange={(event) => setFiles(event.target.checked)} />
        Show file names
      </label>
      <DataTable caption="Recent exports" style={{ '--s2g-table-inset': 'var(--s2g-space-2)' }}>
        <thead>
          <tr>
            <TableSelectionCell
              {...selection}
              visibleIds={sorted.map((report) => report.file)}
              label="Select all visible exports"
            />
            <SortableHeader
              direction={sort?.column === 'report' ? sort.direction : undefined}
              onSortChange={(direction) => setSort({ column: 'report', direction })}
            >
              {files ? 'File name' : 'Report'}
            </SortableHeader>
            <SortableHeader
              data-numeric
              direction={sort?.column === 'rows' ? sort.direction : undefined}
              onSortChange={(direction) => setSort({ column: 'rows', direction })}
            >
              Rows
            </SortableHeader>
            <th scope="col" data-numeric>
              Size
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((report) => (
            <tr key={report.file}>
              <TableSelectionCell
                {...selection}
                rowId={report.file}
                label={`Select ${report[label]}`}
              />
              <th scope="row">{report[label]}</th>
              <td data-numeric>{report.rows.toLocaleString('en-US')}</td>
              <td data-numeric>{report.size}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </div>
  );
}
