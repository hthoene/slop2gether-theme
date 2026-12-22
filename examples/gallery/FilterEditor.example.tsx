import { useState } from 'react';
import {
  DataTable,
  FilterEditor,
  type FilterField,
  type FilterGroup,
  type FilterRule,
} from '@slop2gether/react';
import type { Example } from './gallery';

const jobs = [
  { title: 'Tide chart', ink: 'Blue', copies: 180 },
  { title: 'Jazz night', ink: 'Red', copies: 70 },
  { title: 'Dock map', ink: 'Blue', copies: 50 },
  { title: 'Field notes', ink: 'Moss', copies: 240 },
  { title: 'Sea glass', ink: 'Blue', copies: 100 },
  { title: 'Ferry pass', ink: 'Red', copies: 300 },
  { title: 'Seed swap', ink: 'Moss', copies: 60 },
  { title: 'Kite plans', ink: 'Blue', copies: 125 },
  { title: 'Live sets', ink: 'Red', copies: 90 },
  { title: 'Trail map', ink: 'Moss', copies: 150 },
];

const fields: FilterField[] = [
  {
    value: 'title',
    label: 'Print',
    placeholder: 'Title',
    comparisons: [
      { value: 'contains', label: 'contains' },
      { value: 'starts', label: 'starts with' },
    ],
  },
  {
    value: 'ink',
    label: 'Ink',
    placeholder: 'Choose ink',
    comparisons: [
      { value: 'is', label: 'is' },
      { value: 'exclude', label: 'is not' },
    ],
    options: ['Blue', 'Moss', 'Red'].map((value) => ({ value, label: value })),
  },
  {
    value: 'copies',
    label: 'Copies',
    type: 'number',
    comparisons: [
      { value: 'min', label: 'at least' },
      { value: 'under', label: 'under' },
      { value: 'equals', label: 'exactly' },
    ],
  },
];

function matches(job: (typeof jobs)[number], rule: FilterRule) {
  const { field, comparison, value } = rule;
  if (field === 'ink') return comparison === 'is' ? job.ink === value : job.ink !== value;
  if (field === 'copies') {
    const count = Number(value);
    if (comparison === 'min') return job.copies >= count;
    if (comparison === 'under') return job.copies < count;
    return job.copies === count;
  }
  const title = job.title.toLowerCase();
  const term = value.trim().toLowerCase();
  return comparison === 'contains' ? title.includes(term) : title.startsWith(term);
}

function JobTable({ visible }: { visible: typeof jobs }) {
  return (
    <DataTable
      caption="Risograph queue"
      style={{ '--s2g-table-inset': 'var(--s2g-space-2)', '--s2g-table-column-min': '4ch' }}
    >
      <thead>
        <tr>
          <th scope="col">Print</th>
          <th scope="col">Ink</th>
          <th scope="col" data-numeric>
            Copies
          </th>
        </tr>
      </thead>
      <tbody>
        {visible.map(({ title, ink, copies }) => (
          <tr key={title}>
            <th scope="row">{title}</th>
            <td>{ink}</td>
            <td data-numeric>{copies}</td>
          </tr>
        ))}
        {!visible.length && (
          <tr>
            <td colSpan={3}>No matching jobs. Change or remove a rule.</td>
          </tr>
        )}
      </tbody>
    </DataTable>
  );
}

function PrintQueue() {
  const [filter, setFilter] = useState<FilterGroup>({
    match: 'all',
    rules: [
      { id: 'color', field: 'ink', comparison: 'is', value: 'Blue' },
      { id: 'run', field: 'copies', comparison: 'min', value: '100' },
    ],
  });
  const active = filter.rules.filter((rule) => rule.value.trim());
  const visible = jobs.filter((job) => {
    const test = (rule: FilterRule) => matches(job, rule);
    return !active.length || (filter.match === 'all' ? active.every(test) : active.some(test));
  });

  return (
    <div className="field-demo">
      <FilterEditor
        aria-label="Filter print jobs"
        fields={fields}
        value={filter}
        onValueChange={setFilter}
        result={`${visible.length} of ${jobs.length} jobs`}
      />
      <JobTable visible={visible} />
    </div>
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: PrintQueue,
  icon: 'M3 5h18M6 12h12M9 19h6',
} satisfies Example;
