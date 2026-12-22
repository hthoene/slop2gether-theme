import { useId, useRef, useState } from 'react';
import {
  Button,
  DataTable,
  Dialog,
  FilterEditor,
  FormField,
  IconButton,
  Notice,
  Select,
  Stack,
  TextField,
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

const storageKey = 's2g-gallery-print-views';
const custom = 'Custom rules';
const initial: FilterGroup = {
  match: 'all',
  rules: [
    { id: 'color', field: 'ink', comparison: 'is', value: 'Blue' },
    { id: 'run', field: 'copies', comparison: 'min', value: '100' },
  ],
};

function validRule(rule: unknown): rule is Omit<FilterRule, 'id'> {
  if (!rule || typeof rule !== 'object') return false;
  const { field, comparison, value } = rule as Partial<FilterRule>;
  const definition = fields.find((item) => item.value === field);
  return (
    typeof value === 'string' &&
    !!definition?.comparisons.some((item) => item.value === comparison) &&
    (!value || !definition.options || definition.options.some((item) => item.value === value)) &&
    (definition.type !== 'number' || Number.isFinite(Number(value)))
  );
}

function readViews() {
  const views = new Map<string, FilterGroup>();
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      for (const [name, group] of Object.entries(data)) {
        const { match, rules } = group ?? {};
        if (!name.trim() || (match !== 'all' && match !== 'any')) continue;
        if (Array.isArray(rules) && rules.every(validRule)) {
          // A new editor can generate the same IDs as the previous session.
          views.set(name, {
            match,
            rules: rules.map((rule, i) => ({ ...rule, id: `saved-${i}` })),
          });
        }
      }
    }
    return { views, temporary: false };
  } catch {
    return { views, temporary: true };
  }
}

function sameFilter(saved: FilterGroup | undefined, next: FilterGroup) {
  return (
    saved?.match === next.match &&
    saved.rules.length === next.rules.length &&
    saved.rules.every(({ field, comparison, value }, i) => {
      const rule = next.rules[i];
      return field === rule.field && comparison === rule.comparison && value === rule.value;
    })
  );
}

function useQueueViews() {
  const [{ views, temporary }, setViews] = useState(readViews);
  const [selected, select] = useState('');
  const [drafts, setDrafts] = useState(new Map<string, FilterGroup>());
  const filter = drafts.get(selected) ?? views.get(selected) ?? initial;

  function edit(next: FilterGroup) {
    const copy = new Map(drafts);
    if (sameFilter(views.get(selected), next)) copy.delete(selected);
    else copy.set(selected, next);
    setDrafts(copy);
  }

  function store(name: string, group?: FilterGroup) {
    const next = new Map(views);
    if (group) next.set(name, group);
    else next.delete(name);
    const remaining = new Map(drafts);
    remaining.delete(name);
    setDrafts(remaining);
    select(group ? name : '');
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(next)));
      setViews({ views: next, temporary: false });
    } catch {
      setViews({ views: next, temporary: true });
    }
  }

  return { views, temporary, selected, select, filter, drafts, edit, store };
}

type QueueViews = ReturnType<typeof useQueueViews>;

function SaveView({ views, store, filter }: QueueViews) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [name, setName] = useState('');
  const trimmed = name.trim().replace(/\s+/g, ' ');
  const taken = [custom, ...views.keys()].some(
    (key) => key.toLowerCase() === trimmed.toLowerCase(),
  );
  const error = taken ? 'Choose a different name.' : name && !trimmed ? 'Enter a name.' : undefined;

  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>Save as…</Button>
      <Dialog ref={dialog} aria-labelledby={title} style={{ '--s2g-dialog-width': '24rem' }}>
        <form
          className="s2g-dialog-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (!trimmed || taken) return;
            dialog.current?.close();
            store(trimmed, filter);
            setName('');
          }}
        >
          <h2 className="s2g-dialog-title" id={title}>
            Save print queue view
          </h2>
          <FormField label="View name" error={error}>
            <TextField value={name} onChange={(event) => setName(event.currentTarget.value)} />
          </FormField>
          <div className="s2g-dialog-actions">
            <Button onClick={() => dialog.current?.close()}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={!trimmed || taken}>
              Save view
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

function DeleteView({ name, remove }: { name: string; remove: () => void }) {
  const confirmation = useRef<HTMLDialogElement>(null);
  const title = useId();

  return (
    <>
      <IconButton label="Delete view" onClick={() => confirmation.current?.showModal()}>
        <svg
          viewBox="0 0 16 16"
          stroke="currentColor"
          fill="none"
          strokeLinecap="round"
          strokeWidth="1.4"
        >
          <path d="M2 4h12M6 4V2h4v2M4 4l.6 10h6.8L12 4M7 7v4M9 7v4" />
        </svg>
      </IconButton>
      <Dialog ref={confirmation} aria-labelledby={title} style={{ '--s2g-dialog-width': '24rem' }}>
        <h2 className="s2g-dialog-title" id={title}>
          Delete “{name}”?
        </h2>
        <p className="s2g-dialog-description">
          This permanently removes the view and its edits. Print jobs stay in the queue.
        </p>
        <div className="s2g-dialog-actions">
          <Button onClick={() => confirmation.current?.close()}>Cancel</Button>
          <Button
            variant="destructive"
            onClick={() => {
              confirmation.current?.close();
              remove();
            }}
          >
            Delete view
          </Button>
        </div>
      </Dialog>
    </>
  );
}

function ViewBar(state: QueueViews) {
  const { views, selected, select, filter, drafts, edit, store } = state;
  const picker = useRef<HTMLSelectElement>(null);
  const saved = views.get(selected);
  const edited = drafts.has(selected);

  return (
    <Stack direction="row" gap="small">
      <div style={{ flex: '1 1 9rem' }}>
        <Select
          ref={picker}
          aria-label="Print queue view"
          aria-description={saved && edited ? 'Unsaved changes' : undefined}
          value={selected}
          onChange={(event) => select(event.currentTarget.value)}
        >
          <option value="">{custom}</option>
          {[...views.keys()].map((name) => (
            <option
              key={name}
              value={name}
              aria-label={drafts.has(name) ? `${name} (edited)` : undefined}
            >
              {drafts.has(name) ? `• ${name}` : name}
            </option>
          ))}
        </Select>
      </div>
      <SaveView {...state} />
      {saved && (
        <Stack direction="row" gap="small">
          <Button variant="primary" aria-disabled={!edited} onClick={() => store(selected, filter)}>
            Update
          </Button>
          <Button aria-disabled={!edited} onClick={() => edit(saved)}>
            Reset
          </Button>
          <DeleteView
            name={selected}
            remove={() => {
              store(selected);
              picker.current?.focus();
            }}
          />
        </Stack>
      )}
    </Stack>
  );
}

function PrintQueue() {
  const state = useQueueViews();
  const { filter } = state;
  const active = filter.rules.filter((rule) => rule.value.trim());
  const visible = jobs.filter((job) => {
    const test = (rule: FilterRule) => matches(job, rule);
    return !active.length || (filter.match === 'all' ? active.every(test) : active.some(test));
  });

  return (
    <div className="field-demo">
      <ViewBar {...state} />
      {state.temporary && (
        <Notice variant="warning" label="Browser storage unavailable" role="alert">
          View changes only last until you leave this example.
        </Notice>
      )}
      <FilterEditor
        aria-label="Filter print jobs"
        fields={fields}
        value={filter}
        onValueChange={state.edit}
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
