import { useState } from 'react';
import { ReorderableList, Switch, Typography } from '@slop2gether/react';
import type { ReorderableListItem } from '@slop2gether/react/reorderable-list';
import type { Example } from './gallery';

function ReorderableListDemo() {
  const [showBoundaryButtons, setShowBoundaryButtons] = useState(true);
  const [sections, setSections] = useState<ReorderableListItem[]>([
    { id: 'updates', label: 'Studio news' },
    { id: 'events', label: 'Workshops and events', fixed: true },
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
        Drag the six dots or use the arrows to move Studio news past Workshops and events. The
        events section stays in second place. Press Escape or release outside the list to cancel a
        drag.
      </Typography>
    </div>
  );
}

export default {
  group: 'Data',
  render: ReorderableListDemo,
  icon: 'M3 6h10M3 12h10M3 18h10M19 4v16M16 7l3-3 3 3M16 17l3 3 3-3',
} satisfies Example;
