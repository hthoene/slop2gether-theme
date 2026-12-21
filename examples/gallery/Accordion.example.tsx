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
  { id: 'contact', summary: 'Contact', label: 'Host', value: 'Alex Morgan' },
];

function AccordionDemo() {
  const [showLocation, setShowLocation] = useState(true);
  const [mode, setMode] = useState('multiple');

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
        Focus a heading and use ↑ or ↓ to move between headings. Home jumps to the first and End to
        the last. Press Enter or Space to toggle a section.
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
        items={sections.map(({ id, summary, label, value }) => ({
          id,
          summary,
          hidden: id === 'location' && !showLocation,
          open: id === 'event',
          children: (
            <FormField label={label}>
              <TextField defaultValue={value} />
            </FormField>
          ),
        }))}
      />
    </div>
  );
}

export default {
  group: 'Navigation',
  render: AccordionDemo,
  icon: 'M3 3h18v18H3z M3 15h18 M7 7h5 M7 11h7 M15 8l2-2 2 2 M15 17l2 2 2-2',
} satisfies Example;
