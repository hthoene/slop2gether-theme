import { useRef, useState } from 'react';
import { type ActiveFilter, ActiveFilters, Button, SearchField, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const initial: ActiveFilter[] = [
  { id: 'status', label: 'Open' },
  { id: 'team', label: 'Design team', fixed: true },
  { id: 'priority', label: 'High priority' },
  { id: 'owner', label: 'Assigned to me' },
  { id: 'due', label: 'Due this week' },
  { id: 'project', label: 'Project: International partner onboarding' },
];

function ActiveFiltersDemo() {
  const [filters, setFilters] = useState(initial);
  const [locked, setLocked] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const active = query.trim()
    ? [...filters, { id: 'query', label: `Search: ${query.trim()}` }]
    : filters;

  return (
    <div className="field-demo">
      <label className="row">
        Lock filters
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <SearchField
        ref={search}
        aria-label="Search tasks"
        aria-disabled={locked}
        placeholder="Search tasks"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ActiveFilters
        aria-label="Active task filters"
        aria-disabled={locked}
        filters={active}
        maxVisible={3}
        onRemove={(id) => {
          if (id === 'query') setQuery('');
          else setFilters(filters.filter((filter) => filter.id !== id));
        }}
        onClearAll={(remaining) => {
          setFilters(remaining);
          setQuery('');
        }}
        emptyFocusRef={search}
      />
      <div className="row">
        <span role="status" dir="auto" style={{ marginBlockStart: 0 }}>
          {active.length === 1 ? '1 active filter' : `${active.length} active filters`}
        </span>
        <Button
          disabled={filters.length === initial.length}
          aria-disabled={locked}
          onClick={() => setFilters(initial)}
        >
          Restore filters
        </Button>
      </div>
    </div>
  );
}

export default {
  group: 'Data',
  render: ActiveFiltersDemo,
  icon: 'M3 4h18l-7 8v6l-4 2v-8z',
} satisfies Example;
