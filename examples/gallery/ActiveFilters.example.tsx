import { useRef, useState } from 'react';
import { ActiveFilters, Button } from '@slop2gether/react';
import type { Example } from './gallery';

const initial = [
  { id: 'status', label: 'Open' },
  { id: 'priority', label: 'High priority' },
  { id: 'owner', label: 'Assigned to me' },
  { id: 'project', label: 'Project: International partner onboarding' },
];

function ActiveFiltersDemo() {
  const [filters, setFilters] = useState(initial);
  const action = useRef<HTMLButtonElement>(null);
  const allActive = filters.length === initial.length;

  return (
    <div className="field-demo">
      <ActiveFilters
        aria-label="Active task filters"
        filters={filters}
        onRemove={(id) => setFilters(filters.filter((filter) => filter.id !== id))}
        emptyFocusRef={action}
      />
      <div className="row">
        <span role="status" dir="auto" style={{ marginBlockStart: 0 }}>
          {filters.length === 1 ? '1 active filter' : `${filters.length} active filters`}
        </span>
        <Button ref={action} onClick={() => setFilters(allActive ? [] : initial)}>
          {allActive ? 'Clear all' : 'Restore filters'}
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
