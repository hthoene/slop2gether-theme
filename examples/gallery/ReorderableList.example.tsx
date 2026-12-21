import { useState } from 'react';
import { ReorderableList } from '@slop2gether/react';
import type { Example } from './gallery';

function ReorderableListDemo() {
  const [sections, setSections] = useState([
    { id: 'updates', label: 'Studio news' },
    { id: 'events', label: 'Workshops and events' },
    { id: 'interview', label: 'Artist interview' },
    { id: 'links', label: 'Recommended reading' },
  ]);

  return (
    <ReorderableList aria-label="Newsletter sections" items={sections} onReorder={setSections} />
  );
}

export default {
  group: 'Data',
  render: ReorderableListDemo,
  icon: 'M3 6h10M3 12h10M3 18h10M19 4v16M16 7l3-3 3 3M16 17l3 3 3-3',
} satisfies Example;
