import { useState } from 'react';
import {
  Accordion,
  FormField,
  SegmentedControl,
  SettingRow,
  Switch,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const sections = [
  { id: 'event', summary: 'Event', label: 'Title', value: 'Bookbinding workshop' },
  { id: 'location', summary: 'Location', label: 'Venue', value: 'Riverside Studio' },
  { id: 'contact', summary: 'Contact', label: 'Host', value: '' },
];

function useWorkshopSections(showLocation: boolean) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  return sections.map(({ id, summary, label, value }) => {
    const draft = drafts[id] ?? value;
    const error = draft.trim() ? null : `${label} is required.`;
    return {
      id,
      summary,
      dirty: draft !== value,
      error,
      hidden: id === 'location' && !showLocation,
      open: id === 'event',
      children: (
        <FormField label={label} error={error} hint={error ? undefined : 'Shown on the invite.'}>
          <TextField
            required
            value={draft}
            onChange={(event) => setDrafts({ ...drafts, [id]: event.currentTarget.value })}
          />
        </FormField>
      ),
    };
  });
}

function AccordionDemo() {
  const [showLocation, setShowLocation] = useState(true);
  const [mode, setMode] = useState('multiple');
  const items = useWorkshopSections(showLocation);

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Open sections"
        items={[
          { value: 'single', label: 'One at a time' },
          { value: 'multiple', label: 'Allow several' },
        ]}
        value={mode}
        onValueChange={setMode}
      />
      <Typography variant="caption">
        A dot marks unsaved changes. Restore the original value to clear it. Use ↑ or ↓, Home and
        End to move between headings. Press Enter or Space to toggle a section.
      </Typography>
      <SettingRow
        label="Show location"
        description="Hidden sections keep their edits and skip Expand all and Collapse all."
      >
        <Switch
          checked={showLocation}
          onChange={(event) => setShowLocation(event.currentTarget.checked)}
        />
      </SettingRow>
      <Accordion
        label="Workshop details"
        expansionControls
        multiple={mode === 'multiple'}
        items={items}
      />
    </div>
  );
}

export default {
  group: 'Navigation',
  render: AccordionDemo,
  icon: 'M3 3h18v18H3z M3 15h18 M7 7h5 M7 11h7 M15 8l2-2 2 2 M15 17l2 2 2-2',
} satisfies Example;
