import { useState } from 'react';
import { AvatarGroup, SegmentedControl, Switch } from '@slop2gether/react';
import { availabilityLabels } from './availability';
import type { Example } from './gallery';
import { portrait } from './portrait';

const people = [
  { id: 'maya', name: 'Maya Chen', src: portrait, availability: 'available' },
  { id: 'sam', name: 'Sam Rivera', availability: 'away' },
  { id: 'leila', name: 'Leila Noor', availability: 'busy' },
  { id: 'jo', name: 'Jo Park' },
  { id: 'dani', name: 'Dani Costa', availability: 'available' },
  { id: 'imani', name: 'Imani Okafor', availability: 'away' },
  { id: 'sana', name: 'Sana Morgan', availability: 'available' },
  { id: 'alex-design', name: 'Alex Morgan', detail: 'Design', availability: 'busy' },
  {
    id: 'alex-support',
    name: 'Alex Morgan',
    detail: 'Customer Support',
    availability: 'available',
  },
  { id: 'jose', name: 'José Reyes', detail: 'Montréal Design' },
  { id: 'noor', name: 'Noor Saleh', detail: 'San José Support', availability: 'available' },
  { id: 'morgan', name: 'Morgan Lee', availability: 'away' },
  { id: 'lucas', name: 'Lucas Kim', detail: 'Montréal Support' },
] as const;

function AvatarGroupDemo() {
  const [customLabels, setCustomLabels] = useState(true);
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [limit, setLimit] = useState('7');
  return (
    <>
      <strong>Avatar limit</strong>
      <SegmentedControl
        style={{ marginBlockStart: 'var(--s2g-space-2)' }}
        label="Avatar limit"
        value={limit}
        onValueChange={setLimit}
        items={[
          { value: '3', label: '3' },
          { value: '5', label: '5' },
          { value: '7', label: '7' },
        ]}
      />
      <label className="row" style={{ marginBlockStart: 'var(--s2g-space-4)' }}>
        <Switch
          checked={customLabels}
          onChange={(event) => setCustomLabels(event.currentTarget.checked)}
        />
        Custom availability labels
      </label>
      <label className="row" style={{ marginBlockStart: 'var(--s2g-space-2)' }}>
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
        Ignore accents
      </label>
      <p>Open the count and try “Alex Support” or turn on Ignore accents for “Jose Montreal”.</p>
      <div style={{ marginBlockStart: 'var(--s2g-space-4)' }}>
        <strong>Contributors</strong>
        <AvatarGroup
          label="Contributors"
          searchLabel="Name or team"
          searchMode="words"
          ignoreAccents={ignoreAccents}
          people={people}
          availabilityLabels={customLabels ? availabilityLabels : undefined}
          maxVisible={Number(limit)}
          style={{ marginBlockStart: 'var(--s2g-space-2)' }}
        />
      </div>
    </>
  );
}

export default {
  group: 'Data',
  render: AvatarGroupDemo,
  icon: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M2 21a7 7 0 0 1 14 0 M16 4a4 4 0 0 1 0 8 M17 15q5 1 5 6',
} satisfies Example;
