import { useState } from 'react';
import { ReorderableList, Switch, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function ReorderableListDemo() {
  const [showBoundaryButtons, setShowBoundaryButtons] = useState(true);
  const [sections, setSections] = useState([
    { id: 'updates', label: 'Studio news' },
    { id: 'events', label: 'Workshops and events' },
    { id: 'interview', label: 'Artist interview' },
    { id: 'links', label: 'Recommended reading' },
  ]);

  return (
    <div className="field-demo">
      <label className="row">
        <Switch
          checked={showBoundaryButtons}
          onChange={(event) => setShowBoundaryButtons(event.currentTarget.checked)}
        />
        Show top and bottom buttons
      </label>
      <ReorderableList
        aria-label="Newsletter sections"
        items={sections}
        onReorder={setSections}
        showBoundaryButtons={showBoundaryButtons}
      />
      <Typography variant="caption">
        Use Enter or Space on an arrow to move a section. Drag the six dots to the insertion line.
        Press Escape or release outside the list to cancel.
      </Typography>
    </div>
  );
}

export default {
  group: 'Data',
  render: ReorderableListDemo,
  icon: 'M3 6h10M3 12h10M3 18h10M19 4v16M16 7l3-3 3 3M16 17l3 3 3-3',
} satisfies Example;
