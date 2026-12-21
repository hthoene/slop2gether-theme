import { useState } from 'react';
import {
  Accordion,
  Button,
  FormField,
  SegmentedControl,
  SettingRow,
  Stack,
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

function useWorkshopSections(showLocation: boolean, lockEvent: boolean, hideLocation: () => void) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  return sections.map(({ id, summary, label, value }) => {
    const draft = drafts[id] ?? value;
    const error = draft.trim() ? null : `${label} is required.`;
    return {
      id,
      summary,
      'aria-disabled': lockEvent && id === 'event',
      dirty: draft !== value,
      error,
      hidden: id === 'location' && !showLocation,
      open: id === 'event',
      children: (
        <Stack gap="small">
          <FormField label={label} error={error} hint={error ? undefined : 'Shown on the invite.'}>
            <TextField
              required
              value={draft}
              onChange={(event) => setDrafts({ ...drafts, [id]: event.currentTarget.value })}
            />
          </FormField>
          {id === 'location' && <Button onClick={hideLocation}>Hide location</Button>}
        </Stack>
      ),
    };
  });
}

function AccordionDemo() {
  const [showLocation, setShowLocation] = useState(true);
  const [mode, setMode] = useState('multiple');
  const [lock, setLock] = useState('none');
  const items = useWorkshopSections(showLocation, lock === 'event', () => setShowLocation(false));

  return (
    <Stack>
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
        A dot marks unsaved changes. Move between headings with ↑, ↓, Home or End. Press Enter or
        Space to toggle an unlocked section.
      </Typography>
      <SettingRow
        label="Show location"
        description="Choose “Hide location” inside Location to focus Contact. Your edits are preserved."
      >
        <Switch
          checked={showLocation}
          onChange={(event) => setShowLocation(event.currentTarget.checked)}
        />
      </SettingRow>
      <SegmentedControl
        label="Lock headings"
        items={[
          { value: 'none', label: 'Unlocked' },
          { value: 'event', label: 'Lock Event' },
          { value: 'all', label: 'Lock all' },
        ]}
        value={lock}
        onValueChange={setLock}
      />
      <Accordion
        label="Workshop details"
        aria-disabled={lock === 'all'}
        expansionControls
        multiple={mode === 'multiple'}
        items={items}
      />
    </Stack>
  );
}

export default {
  group: 'Navigation',
  render: AccordionDemo,
  icon: 'M3 3h18v18H3z M3 15h18 M7 7h5 M7 11h7 M15 8l2-2 2 2 M15 17l2 2 2-2',
} satisfies Example;
