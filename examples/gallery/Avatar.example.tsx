import { useState } from 'react';
import { Avatar, SegmentedControl, Switch } from '@slop2gether/react';
import { availabilityLabels } from './availability';
import type { Example } from './gallery';
import { portrait } from './portrait';

const people = [
  { name: 'Maya Chen', src: portrait, picture: 'Profile picture', availability: 'available' },
  { name: 'Sam Rivera', src: undefined, picture: 'No picture', availability: 'away' },
  {
    name: 'Leila Noor',
    src: 'data:image/png,invalid',
    picture: 'Load error',
    availability: 'busy',
  },
] as const;

function AvatarDemo() {
  const [size, setSize] = useState('var(--s2g-space-10)');
  const [showAvailability, setShowAvailability] = useState(true);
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
      <label className="row" style={{ marginBlockStart: 'var(--s2g-space-4)' }}>
        <Switch
          checked={showAvailability}
          onChange={(event) => setShowAvailability(event.currentTarget.checked)}
        />
        Show availability
      </label>
      {people.map(({ name, src, picture, availability }) => (
        <div className="row" key={name} style={{ marginBlockStart: 'var(--s2g-space-4)' }}>
          <Avatar
            availability={showAvailability ? availability : undefined}
            availabilityLabels={availabilityLabels}
            aria-hidden="true"
            name={name}
            src={src}
            style={{ '--s2g-avatar-size': size }}
          />
          <div>
            <strong>{name}</strong>
            <p style={{ color: 'var(--s2g-text-muted)' }}>
              {showAvailability ? availabilityLabels[availability] : picture}
            </p>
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
