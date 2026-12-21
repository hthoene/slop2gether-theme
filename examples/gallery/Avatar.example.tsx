import { useState } from 'react';
import { Avatar, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';
import { portrait } from './portrait';

const people = [
  { name: 'Maya Chen', src: portrait, status: 'Profile picture' },
  { name: 'Sam Rivera', status: 'No picture' },
  { name: 'Leila Noor', src: 'data:image/png,invalid', status: 'Load error' },
];

function AvatarDemo() {
  const [size, setSize] = useState('var(--s2g-space-10)');
  return (
    <>
      <SegmentedControl
        label="Avatar size"
        value={size}
        onValueChange={setSize}
        items={[
          { value: 'var(--s2g-space-8)', label: 'Small' },
          { value: 'var(--s2g-space-10)', label: 'Medium' },
          { value: 'var(--s2g-space-12)', label: 'Large' },
        ]}
      />
      {people.map(({ name, src, status }) => (
        <div className="row" key={name} style={{ marginBlockStart: 'var(--s2g-space-4)' }}>
          <Avatar aria-hidden="true" name={name} src={src} style={{ '--s2g-avatar-size': size }} />
          <div>
            <strong>{name}</strong>
            <p style={{ color: 'var(--s2g-text-muted)' }}>{status}</p>
          </div>
        </div>
      ))}
    </>
  );
}

export default {
  group: 'Data',
  render: AvatarDemo,
  icon: 'M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M4 21a8 7 0 0 1 16 0',
} satisfies Example;
