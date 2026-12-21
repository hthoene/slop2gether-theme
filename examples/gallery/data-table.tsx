import { useRef, useState, type RefObject } from 'react';
import {
  ActiveFilters,
  Button,
  DataTable,
  EmptyState,
  FormField,
  Pagination,
  SearchField,
  Select,
  SortableHeader,
  TableColumnPicker,
  TableSelectionCell,
  type SortDirection,
} from '@slop2gether/react';

const reports = [
  { title: 'Audience', file: 'newsletter-subscribers-2026-03.csv', rows: 12480, size: '1.8 MB' },
  { title: 'Campaigns', file: 'campaign-performance-2026-03.csv', rows: 326, size: '74 KB' },
  { title: 'Clicks', file: 'outbound-link-clicks-2026-03.csv', rows: 5922, size: '680 KB' },
  { title: 'Deliveries', file: 'newsletter-deliveries-2026-03.csv', rows: 11820, size: '1.5 MB' },
  { title: 'Devices', file: 'device-types-2026-03.csv', rows: 57, size: '9 KB' },
  { title: 'Opens', file: 'newsletter-opens-2026-03.csv', rows: 8246, size: '923 KB' },
  { title: 'Referrals', file: 'referral-sources-2026-03.csv', rows: 807, size: '96 KB' },
  { title: 'Signups', file: 'newsletter-signups-2026-03.csv', rows: 1530, size: '241 KB' },
  { title: 'Unsubscribes', file: 'newsletter-unsubscribes-2026-03.csv', rows: 98, size: '15 KB' },
];

const pageSize = 3;
const ranges = [
  { id: 'small', label: 'Under 1,000 rows', matches: (rows: number) => rows < 1000 },
  { id: 'large', label: '1,000+ rows', matches: (rows: number) => rows >= 1000 },
];
const initialFilters = { query: '', range: '' };

const columns = [
  { id: 'file', label: 'File name' },
  { id: 'rows', label: 'Rows' },
  { id: 'size', label: 'Size' },
] as const;

type Column = (typeof columns)[number];
type Sort = { column: 'title' | 'file' | 'rows'; direction: SortDirection };

function findReports({ query, range }: typeof initialFilters, sort?: Sort) {
  const term = query.trim().toLowerCase();
  const limit = ranges.find(({ id }) => id === range);
  const matches = reports.filter(
    ({ title, file, rows }) =>
      (title.toLowerCase().includes(term) || file.toLowerCase().includes(term)) &&
      (!limit || limit.matches(rows)),
  );
  if (!sort) return matches;
  const { column, direction } = sort;
  return matches.sort((a, b) => {
    const order = column === 'rows' ? a.rows - b.rows : a[column].localeCompare(b[column]);
    return direction === 'ascending' ? order : -order;
  });
}

type ReportFiltersProps = {
  search: RefObject<HTMLInputElement | null>;
  filters: typeof initialFilters;
  onChange: (filters: typeof initialFilters) => void;
};

function ReportFilters({ search, filters, onChange }: ReportFiltersProps) {
  const { query, range } = filters;
  const active = [];
  if (query.trim()) active.push({ id: 'query', label: `Search: ${query.trim()}` });
  const limit = ranges.find(({ id }) => id === range);
  if (limit) active.push({ id: 'range', label: limit.label });

  return (
    <>
      <div className="bar">
        <FormField label="Search exports" style={{ flex: '2 1 14rem' }}>
          <SearchField
            ref={search}
            placeholder="Report or file name"
            value={query}
            clearLabel="Clear export search"
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
          />
        </FormField>
        <FormField label="Row count" style={{ flex: '1 1 11rem' }}>
          <Select
            value={range}
            onChange={(event) => onChange({ ...filters, range: event.target.value })}
          >
            <option value="">All counts</option>
            {ranges.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <ActiveFilters
        aria-label="Active export filters"
        filters={active}
        onRemove={(id) => onChange({ ...filters, [id]: '' })}
        emptyFocusRef={search}
      />
    </>
  );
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

type ReportTableProps = ReportHeadersProps & {
  items: typeof reports;
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
};

function ReportTable({ items, selectedIds, onSelectionChange, ...headers }: ReportTableProps) {
  const selection = { selectedIds, onSelectionChange };
  return (
    <DataTable caption="Recent exports" style={{ '--s2g-table-inset': 'var(--s2g-space-2)' }}>
      <thead>
        <tr>
          <TableSelectionCell
            {...selection}
            visibleIds={items.map((report) => report.file)}
            label="Select all visible exports"
          />
          <ReportHeaders {...headers} />
        </tr>
      </thead>
      <tbody>
        {items.map(({ title, ...values }) => (
          <tr key={values.file}>
            <TableSelectionCell {...selection} rowId={values.file} label={`Select ${title}`} />
            <th scope="row">{title}</th>
            {headers.optional.map(({ id }) => (
              <td key={id} data-numeric={id !== 'file' || undefined}>
                {id === 'rows' ? values.rows.toLocaleString('en-US') : values[id]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

function useReports() {
  const search = useRef<HTMLInputElement>(null);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [visible, setVisible] = useState(new Set<Column['id']>(['rows', 'size']));
  const [selectedIds, setSelectedIds] = useState(new Set<string>());
  const [sort, setSort] = useState<Sort>();
  const matches = findReports(filters, sort);
  const start = (page - 1) * pageSize;
  const items = matches.slice(start, start + pageSize);

  function changeFilters(next: typeof initialFilters) {
    setFilters(next);
    setPage(1);
  }

  function changeSort(next?: Sort) {
    setSort(next);
    setPage(1);
  }

  function changeColumns(next: Set<Column['id']>) {
    if (sort && sort.column !== 'title' && !next.has(sort.column)) changeSort();
    setVisible(next);
  }

  return {
    controls: { search, filters, onChange: changeFilters },
    picker: { columns, visibleColumns: visible, onVisibilityChange: changeColumns },
    table: {
      items,
      selectedIds,
      onSelectionChange: setSelectedIds,
      optional: columns.filter(({ id }) => visible.has(id)),
      sort,
      onSort: changeSort,
    },
    paging: { page, pageCount: Math.ceil(matches.length / pageSize), onPageChange: setPage },
    count: matches.length,
    start,
  };
}

export function DataTableDemo() {
  const { controls, picker, table, paging, count, start } = useReports();

  const end = start + table.items.length;
  const position = table.items.length === 1 ? end : `${start + 1}–${end}`;
  const total = count === 1 ? '1 export' : `${count} exports`;

  function reset() {
    controls.onChange(initialFilters);
    controls.search.current?.focus();
  }

  return (
    <div className="field-demo">
      <ReportFilters {...controls} />
      <TableColumnPicker label="Optional columns" {...picker} />
      <div className="bar">
        <p role="status" style={{ marginBlockStart: 0 }}>
          {count > 1 ? `${position} of ${total}` : total}
          <br />
          {table.selectedIds.size} selected overall
        </p>
        <Pagination aria-label="Recent exports" style={{ flex: '0 1 18rem' }} {...paging} />
      </div>
      {count ? (
        <ReportTable {...table} />
      ) : (
        <EmptyState
          heading="No matching exports"
          headingAs="h3"
          description="Try a different report, file name or row count."
          action={<Button onClick={reset}>Reset search and filters</Button>}
        />
      )}
    </div>
  );
}
