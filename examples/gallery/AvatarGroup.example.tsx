import { useState } from 'react';
import { AvatarGroup, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';
import { portrait } from './portrait';

const people = [
  { id: 'maya', name: 'Maya Chen', src: portrait, availability: 'available' },
  { id: 'sam', name: 'Sam Rivera', availability: 'away' },
  { id: 'leila', name: 'Leila Noor', availability: 'busy' },
  { id: 'jo', name: 'Jo Park' },
  { id: 'dani', name: 'Dani Costa', availability: 'available' },
  { id: 'alex', name: 'Alex Morgan', availability: 'busy' },
  { id: 'imani', name: 'Imani Okafor', availability: 'away' },
] as const;

function AvatarGroupDemo() {
  const [limit, setLimit] = useState('5');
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
      <div style={{ marginBlockStart: 'var(--s2g-space-4)' }}>
        <strong>Contributors</strong>
        <AvatarGroup
          label="Contributors"
          people={people}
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
