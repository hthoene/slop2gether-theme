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
    { id: 'exhibitions', label: 'Exhibition guide' },
    { id: 'process', label: 'Behind the scenes' },
    { id: 'members', label: 'Member spotlight' },
    { id: 'residencies', label: 'Open calls' },
    { id: 'archive', label: 'From the archive' },
    { id: 'letters', label: 'Reader letters' },
    { id: 'resources', label: 'Tools and materials' },
    { id: 'preview', label: 'Next issue' },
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
        style={{ maxBlockSize: 'min(24rem, 60svh)', overflowY: 'auto' }}
        items={sections}
        onReorder={setSections}
        showBoundaryButtons={showBoundaryButtons}
      />
      <Typography variant="caption">
        Drag the six dots and hold near the top or bottom edge to scroll. Release to move or press
        Escape to cancel. The events section stays in second place.
      </Typography>
    </div>
  );
}

export default {
  group: 'Data',
  render: ReorderableListDemo,
  icon: 'M3 6h10M3 12h10M3 18h10M19 4v16M16 7l3-3 3 3M16 17l3 3 3-3',
} satisfies Example;
