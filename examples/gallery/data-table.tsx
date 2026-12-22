import { useRef, useState, type RefObject } from 'react';
import { ActiveFilters } from '@slop2gether/react/active-filters';
import { Button } from '@slop2gether/react/button';
import {
  DataTable,
  ExpandableTableRow,
  SortableHeader,
  TableColumnPicker,
  TableSelectionCell,
  type SortDirection,
} from '@slop2gether/react/data-table';
import { EmptyState } from '@slop2gether/react/empty-state';
import { FormField } from '@slop2gether/react/form-field';
import { Highlight } from '@slop2gether/react/highlight';
import { Pagination } from '@slop2gether/react/pagination';
import { SearchField } from '@slop2gether/react/search-field';
import { SegmentedControl } from '@slop2gether/react/segmented-control';
import { Select } from '@slop2gether/react/select';
import { SettingRow } from '@slop2gether/react/setting-row';
import { Switch } from '@slop2gether/react/switch';
import { formatFileSize } from '@slop2gether/theme/components/file-size.mjs';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import { disabledIds, ReportSelection, type ReportSelectionProps } from './report-selection';
import { reports } from './reports';

const ranges = [
  { id: 'small', label: 'Under 1,000 rows', matches: (rows: number) => rows < 1000 },
  { id: 'large', label: '1,000+ rows', matches: (rows: number) => rows >= 1000 },
];
const mediumBytes = 64_000;
const largeBytes = 512_000;
const sizeRanges = [
  { id: 'small', min: 0, max: mediumBytes },
  { id: 'medium', min: mediumBytes, max: largeBytes },
  { id: 'large', min: largeBytes, max: Infinity },
];
const initialFilters = { query: '', range: '', sizeRange: '', ignoreAccents: false };

const optionalColumns = [
  { id: 'file', label: 'File name' },
  { id: 'rows', label: 'Rows' },
  { id: 'size', label: 'Size' },
] as const;

const columns = [
  { id: 'title', label: 'Report', alwaysVisible: true },
  ...optionalColumns,
] as const;

type Column = (typeof optionalColumns)[number];
type ColumnId = (typeof columns)[number]['id'];
type Sort = { column: ColumnId; direction: SortDirection };

function findReports(terms: string[], filters: typeof initialFilters, sort?: Sort) {
  const { ignoreAccents } = filters;
  const matchers = terms.map((term) => createHighlightMatcher(term, { ignoreAccents }));
  const limit = ranges.find(({ id }) => id === filters.range);
  const sizeLimit = sizeRanges.find(({ id }) => id === filters.sizeRange);
  const matches = reports.filter(
    ({ title, file, rows, size }) =>
      (!limit || limit.matches(rows)) &&
      (!sizeLimit || (size >= sizeLimit.min && size < sizeLimit.max)) &&
      matchers.every((matcher) => matcher.test(title) || matcher.test(file)),
  );
  if (!sort) return matches;
  const { column, direction } = sort;
  return matches.sort((a, b) => {
    const order =
      column === 'rows' || column === 'size'
        ? a[column] - b[column]
        : a[column].localeCompare(b[column]);
    return direction === 'ascending' ? order : -order;
  });
}

type ReportFiltersProps = {
  search: RefObject<HTMLInputElement | null>;
  filters: typeof initialFilters;
  formatSize: ReportSelectionProps['formatSize'];
  onChange: (filters: typeof initialFilters) => void;
  onClear: () => void;
};

function reportFilterFields(formatSize: ReportFiltersProps['formatSize']) {
  const sizes = sizeRanges.map(({ id, min, max }) => {
    if (min === 0) return { id, label: `Under ${formatSize(max)}` };
    if (max === Infinity) return { id, label: `${formatSize(min)} or more` };
    return { id, label: `${formatSize(min)} to <${formatSize(max)}` };
  });
  return [
    { key: 'range', label: 'Row count', all: 'All counts', options: ranges, width: '11rem' },
    { key: 'sizeRange', label: 'File size', all: 'All sizes', options: sizes, width: '14rem' },
  ] as const;
}

function ReportFilters({ search, filters, formatSize, onChange, onClear }: ReportFiltersProps) {
  const { query } = filters;
  const fields = reportFilterFields(formatSize);
  const active = [];
  if (query.trim()) active.push({ id: 'query', label: `Search: ${query.trim()}` });
  for (const { key, options } of fields) {
    const selected = options.find(({ id }) => id === filters[key]);
    if (selected) active.push({ id: key, label: selected.label });
  }

  return (
    <>
      <div className="bar">
        <FormField label="Search exports" style={{ flex: '2 1 14rem' }}>
          <SearchField
            ref={search}
            placeholder="Report and file name"
            value={query}
            clearLabel="Clear export search"
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
          />
        </FormField>
        {fields.map(({ key, label, all, options, width }) => (
          <FormField key={key} label={label} style={{ flex: `1 1 ${width}` }}>
            <Select
              value={filters[key]}
              onChange={(event) => onChange({ ...filters, [key]: event.target.value })}
            >
              <option value="">{all}</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  &lrm;{option.label}
                </option>
              ))}
            </Select>
          </FormField>
        ))}
      </div>
      <SettingRow
        label="Ignore accents"
        description="Try “cafe montreal” to match Café in the report title and Montréal in the file name."
      >
        <Switch
          checked={filters.ignoreAccents}
          onChange={(event) => onChange({ ...filters, ignoreAccents: event.currentTarget.checked })}
        />
      </SettingRow>
      <ActiveFilters
        aria-label="Active export filters"
        filters={active}
        onRemove={(id) => onChange({ ...filters, [id]: '' })}
        onClearAll={onClear}
        emptyFocusRef={search}
      />
    </>
  );
}

const initialWidths = { title: 160, file: 238, rows: 96, size: 108 };

type ReportHeadersProps = {
  headersLocked: boolean;
  stickyRowHeaders: boolean;
  widths: typeof initialWidths;
  onResize: (column: keyof typeof initialWidths, width: number) => void;
  optional: readonly Column[];
  sort?: Sort;
  onSort: (sort?: Sort) => void;
};

function ReportHeaders({
  headersLocked,
  optional,
  sort,
  onSort,
  stickyRowHeaders,
  widths,
  onResize,
}: ReportHeadersProps) {
  function resize(id: keyof typeof widths, label: string) {
    return {
      label: label + ' column width',
      width: widths[id],
      onWidthChange: (width: number) => onResize(id, width),
    };
  }

  function sorting(column: Sort['column']) {
    return {
      'aria-disabled': headersLocked,
      direction: sort?.column === column ? sort.direction : undefined,
      sortHints: {
        ascending: 'Sort reports in ascending order',
        descending: 'Sort reports in descending order',
        clear: 'Restore original report order',
      },
      onSortChange: (direction: SortDirection) => onSort({ column, direction }),
      onSortClear: () => onSort(),
    };
  }

  return (
    <>
      <SortableHeader
        {...sorting('title')}
        resize={stickyRowHeaders ? undefined : resize('title', 'Report')}
      >
        Report
      </SortableHeader>
      {optional.map(({ id, label }) => (
        <SortableHeader
          key={id}
          resize={resize(id, label)}
          data-numeric={id !== 'file' || undefined}
          {...sorting(id)}
        >
          {label}
        </SortableHeader>
      ))}
    </>
  );
}

type ReportTableProps = ReportHeadersProps &
  ReportSelectionProps & {
    compact: boolean;
    showTotal: boolean;
    stickyColumnHeaders: boolean;
    stickyFooter: boolean;
    marking: { query: string[]; ignoreAccents: boolean };
    expansion: {
      expandedIds: Set<string>;
      onExpansionChange: (ids: Set<string>) => void;
    };
  };

function PageDetailsButton({ items, expansion }: Pick<ReportTableProps, 'items' | 'expansion'>) {
  const { expandedIds, onExpansionChange } = expansion;
  const unlocked = items.filter(({ locked }) => !locked);
  const allExpanded = unlocked.length > 0 && unlocked.every(({ file }) => expandedIds.has(file));

  function toggle() {
    const next = new Set(expandedIds);
    for (const { file } of unlocked) {
      if (allExpanded) next.delete(file);
      else next.add(file);
    }
    onExpansionChange(next);
  }

  return (
    <Button disabled={!unlocked.length} onClick={toggle} style={{ flex: '0 1 16rem' }}>
      {allExpanded ? 'Hide' : 'Show'} unlocked details on this page
    </Button>
  );
}

function ReportTable({
  tableRef,
  items,
  formatSize,
  marking,
  compact,
  showTotal,
  stickyColumnHeaders,
  stickyFooter,
  selectedIds,
  onSelectionChange,
  expansion,
  ...headers
}: ReportTableProps) {
  const selection = { selectedIds, disabledIds, onSelectionChange };

  function formatReportNumber(column: 'rows' | 'size', value: number) {
    return column === 'size' ? formatSize(value) : value.toLocaleString('en-US');
  }

  return (
    <DataTable
      ref={tableRef}
      caption="Recent exports"
      compact={compact}
      stickyColumnHeaders={stickyColumnHeaders}
      stickyFooter={showTotal && stickyFooter}
      stickyRowHeaders={headers.stickyRowHeaders}
      style={{
        '--s2g-table-max-height': 'min(22rem, 60svh)',
        '--s2g-table-column-min': '14ch',
        '--s2g-table-inset': 'var(--s2g-space-2)',
      }}
    >
      <thead>
        <tr>
          <TableSelectionCell
            {...selection}
            visibleIds={items.map((report) => report.file)}
            label="Select all unlocked exports on this page"
          />
          <ReportHeaders {...headers} />
        </tr>
      </thead>
      <tbody>
        {items.map(({ title, fields, locked, ...values }) => (
          <ExpandableTableRow
            key={values.file}
            aria-disabled={locked}
            rowId={values.file}
            label={
              <span>
                <Highlight {...marking}>{title}</Highlight>
                {locked && ' (locked)'}
              </span>
            }
            {...expansion}
            colSpan={2 + headers.optional.length}
            details={
              <>
                <strong>Export fields</strong>
                <br />
                {fields}
              </>
            }
            selectionCell={
              <TableSelectionCell {...selection} rowId={values.file} label={`Select ${title}`} />
            }
          >
            {headers.optional.map(({ id }) => (
              <td key={id} data-numeric={id !== 'file' || undefined}>
                <bdi>
                  {id === 'file' ? (
                    <Highlight {...marking}>{values.file}</Highlight>
                  ) : (
                    formatReportNumber(id, values[id])
                  )}
                </bdi>
              </td>
            ))}
          </ExpandableTableRow>
        ))}
      </tbody>
      {showTotal && (
        <tfoot>
          <tr>
            <td />
            <th scope="row">Page total</th>
            {headers.optional.map(({ id }) => (
              <td key={id} data-numeric={id !== 'file' || undefined}>
                {id !== 'file' && (
                  <bdi>
                    {formatReportNumber(
                      id,
                      items.reduce((sum, item) => sum + item[id], 0),
                    )}
                  </bdi>
                )}
              </td>
            ))}
          </tr>
        </tfoot>
      )}
    </DataTable>
  );
}

function useReports() {
  const search = useRef<HTMLInputElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [visible, setVisible] = useState(new Set(columns.map(({ id }) => id)));
  const [expandedIds, setExpandedIds] = useState(new Set<string>());
  const [{ selectedIds, previousIds }, setSelection] = useState<{
    selectedIds: Set<string>;
    previousIds?: Set<string>;
  }>({ selectedIds: new Set() });
  const [sort, setSort] = useState<Sort>();
  const terms = filters.query.match(/\S+/g) ?? [];
  const matches = findReports(terms, filters, sort);
  const start = (page - 1) * pageSize;
  const items = matches.slice(start, start + pageSize);

  function changePageSize(size: number) {
    setPageSize(size);
    setPage(Math.floor(start / size) + 1);
  }

  function changeFilters(next: typeof initialFilters) {
    setFilters(next);
    setPage(1);
  }

  function changeSort(next?: Sort) {
    setSort(next);
    setPage(1);
  }

  function changeColumns(next: Set<ColumnId>) {
    if (sort && !next.has(sort.column)) changeSort();
    setVisible(next);
  }

  const selection = {
    tableRef,
    items,
    selectedIds,
    onSelectionChange: (ids: Set<string>) => setSelection({ selectedIds: ids }),
  };
  return {
    controls: {
      search,
      filters,
      onChange: changeFilters,
      onClear: () => changeFilters({ ...initialFilters, ignoreAccents: filters.ignoreAccents }),
    },
    actions: {
      ...selection,
      matches,
      search,
      previousIds,
      onDeselect: (ids: Set<string>) =>
        setSelection({ selectedIds: ids, previousIds: selectedIds }),
    },
    picker: { columns, visibleColumns: visible, onVisibilityChange: changeColumns },
    table: {
      ...selection,
      marking: { query: terms, ignoreAccents: filters.ignoreAccents },
      expansion: { expandedIds, onExpansionChange: setExpandedIds },
      optional: optionalColumns.filter(({ id }) => visible.has(id)),
      showTotal: visible.has('rows') || visible.has('size'),
      sort,
      onSort: changeSort,
    },
    paging: { page, pageCount: Math.ceil(matches.length / pageSize), onPageChange: setPage },
    pageSize,
    changePageSize,
    count: matches.length,
    start,
  };
}

export function DataTableDemo() {
  const { controls, actions, picker, table, paging, pageSize, changePageSize, count, start } =
    useReports();
  const [compact, setCompact] = useState(false);
  const [units, setUnits] = useState('decimal');
  const [headersLocked, setHeadersLocked] = useState(false);
  const [pickerLocked, setPickerLocked] = useState(false);
  const [stickyHeadings, setStickyHeadings] = useState(true);
  const [stickyTotal, setStickyTotal] = useState(true);
  const [stickyNames, setStickyNames] = useState(true);
  const [widths, setWidths] = useState(initialWidths);

  const formatSize = (bytes: number) =>
    formatFileSize(bytes, 'en-US', { binary: units === 'binary' });
  const end = start + table.items.length;
  const position = table.items.length === 1 ? end : `${start + 1}–${end}`;
  const total = count === 1 ? '1 export' : `${count} exports`;

  function reset() {
    controls.onClear();
    controls.search.current?.focus();
  }

  return (
    <div className="field-demo">
      <ReportFilters {...controls} formatSize={formatSize} />
      <div className="bar">
        <TableColumnPicker
          aria-disabled={pickerLocked}
          label="Visible columns"
          allOptionalLabel="All optional columns"
          {...picker}
        />
        <Button
          disabled={headersLocked || columns.every(({ id }) => widths[id] === initialWidths[id])}
          onClick={() => setWidths(initialWidths)}
        >
          Reset column widths
        </Button>
      </div>
      <div className="settings">
        <label>
          Keep column headings in view
          <Switch
            checked={stickyHeadings}
            onChange={(event) => setStickyHeadings(event.currentTarget.checked)}
          />
        </label>
        <label>
          Keep page total in view
          <Switch
            disabled={!table.showTotal}
            checked={stickyTotal}
            onChange={(event) => setStickyTotal(event.currentTarget.checked)}
          />
        </label>
        <label>
          Keep report names in view
          <Switch
            checked={stickyNames}
            onChange={(event) => setStickyNames(event.currentTarget.checked)}
          />
        </label>
        <label>
          Lock column visibility
          <Switch
            checked={pickerLocked}
            onChange={(event) => setPickerLocked(event.currentTarget.checked)}
          />
        </label>
        <label>
          Lock sorting and column widths
          <Switch
            checked={headersLocked}
            onChange={(event) => setHeadersLocked(event.currentTarget.checked)}
          />
        </label>
        <label>
          Compact rows
          <Switch checked={compact} onChange={(event) => setCompact(event.currentTarget.checked)} />
        </label>
      </div>
      <div className="bar">
        File size units
        <SegmentedControl
          label="File size units"
          value={units}
          onValueChange={setUnits}
          items={[
            { value: 'decimal', label: 'Decimal' },
            { value: 'binary', label: 'Binary' },
          ]}
        />
      </div>
      <div className="bar">
        <FormField label="Rows per page">
          <Select value={pageSize} onChange={(event) => changePageSize(Number(event.target.value))}>
            {[2, 3, 5, 10].map((size) => (
              <option key={size}>{size}</option>
            ))}
          </Select>
        </FormField>
        <p role="status" style={{ marginBlockStart: 0 }}>
          <bdi>{count > 1 ? `${position} of ${total}` : total}</bdi>
        </p>
        <Pagination aria-label="Recent exports" style={{ flex: '0 1 18rem' }} {...paging} />
        {count > 0 && <PageDetailsButton items={table.items} expansion={table.expansion} />}
      </div>
      {count ? (
        <ReportTable
          {...table}
          formatSize={formatSize}
          compact={compact}
          stickyColumnHeaders={stickyHeadings}
          stickyFooter={stickyTotal}
          stickyRowHeaders={stickyNames}
          headersLocked={headersLocked}
          widths={widths}
          onResize={(column, width) => setWidths((previous) => ({ ...previous, [column]: width }))}
        />
      ) : (
        <EmptyState
          heading="No matching exports"
          headingAs="h3"
          description="Try a different report, file name, row count or file size."
          action={<Button onClick={reset}>Reset search and filters</Button>}
        />
      )}
      <ReportSelection {...actions} formatSize={formatSize} />
    </div>
  );
}
