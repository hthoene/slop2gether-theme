import { useRef, useState } from 'react';
import {
  Badge,
  Button,
  DataTable,
  SelectionActions,
  Switch,
  TableSelectionCell,
} from '@slop2gether/react';
import type { Example } from './gallery';

const tasks = [
  { id: 'copy', title: 'Copy' },
  { id: 'photos', title: 'Photos' },
  { id: 'layout', title: 'Layout' },
];

function useTaskActions() {
  const table = useRef<HTMLTableElement>(null);
  const [selectedIds, setSelectedIds] = useState(new Set(['copy', 'layout']));
  const [completed, setCompleted] = useState(new Set(['photos']));
  const selection = { selectedIds, onSelectionChange: setSelectedIds };

  function setDone(done: boolean) {
    const next = new Set(completed);
    for (const id of selectedIds) {
      if (done) next.add(id);
      else next.delete(id);
    }
    setCompleted(next);
  }

  function clearSelection() {
    table.current?.tHead?.querySelector('input')?.focus();
    setSelectedIds(new Set());
  }

  return { table, selection, completed, setDone, clearSelection };
}

function SelectionActionsDemo() {
  const { table, selection, completed, setDone, clearSelection } = useTaskActions();
  const [locked, setLocked] = useState(false);
  return (
    <div className="field-demo">
      <DataTable
        ref={table}
        caption="Newsletter tasks"
        style={{ '--s2g-table-inset': 'var(--s2g-space-2)', '--s2g-table-column-min': '5ch' }}
      >
        <thead>
          <tr>
            <TableSelectionCell
              {...selection}
              visibleIds={tasks.map((task) => task.id)}
              label="Select all tasks"
            />
            <th scope="col">Task</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(({ id, title }) => (
            <tr key={id}>
              <TableSelectionCell {...selection} rowId={id} label={`Select ${title}`} />
              <th scope="row">{title}</th>
              <td>
                {completed.has(id) ? <Badge variant="success">Done</Badge> : <Badge>Open</Badge>}
              </td>
            </tr>
          ))}
        </tbody>
      </DataTable>
      <label className="row">
        Lock bulk actions
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <SelectionActions
        aria-label="Task actions"
        aria-disabled={locked}
        count={selection.selectedIds.size}
        onClear={clearSelection}
      >
        <Button variant="primary" onClick={() => setDone(true)}>
          Complete
        </Button>
        <Button onClick={() => setDone(false)}>Reopen</Button>
      </SelectionActions>
    </div>
  );
}

export default {
  group: 'Data',
  render: SelectionActionsDemo,
  icon: 'M3 5l2 2 4-4 M12 5h9 M3 12l2 2 4-4 M12 12h9 M3 18h18v4H3z',
} satisfies Example;
