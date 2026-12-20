import { useState } from 'react';
import { Checkbox, DataTable } from '@slop2gether/react';

const reports = [
  { title: 'Audience', file: 'newsletter-subscribers-2026-03.csv', rows: '12,480', size: '1.8 MB' },
  { title: 'Campaigns', file: 'campaign-performance-2026-03.csv', rows: '326', size: '74 KB' },
  { title: 'Clicks', file: 'outbound-link-clicks-2026-03.csv', rows: '5,922', size: '680 KB' },
];

export function DataTableDemo() {
  const [files, setFiles] = useState(false);
  return (
    <div className="field-demo">
      <label className="s2g-choice">
        <Checkbox checked={files} onChange={(event) => setFiles(event.target.checked)} />
        Show file names
      </label>
      <DataTable caption="Recent exports" style={{ '--s2g-table-inset': 'var(--s2g-space-2)' }}>
        <thead>
          <tr>
            <th scope="col">{files ? 'File name' : 'Report'}</th>
            <th scope="col" data-numeric>
              Rows
            </th>
            <th scope="col" data-numeric>
              Size
            </th>
          </tr>
        </thead>
        <tbody>
          {reports.map(({ title, file, rows, size }) => (
            <tr key={file}>
              <th scope="row">{files ? file : title}</th>
              <td data-numeric>{rows}</td>
              <td data-numeric>{size}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </div>
  );
}
