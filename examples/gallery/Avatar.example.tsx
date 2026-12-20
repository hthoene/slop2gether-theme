import { useState } from 'react';
import { Avatar, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';

const portrait =
  'data:image/svg+xml,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" fill="#ffcf96"/>
    <path fill="#342339" d="M12 48V29C12 0 52 0 52 29v19Z"/>
    <path fill="#6741d9" d="M4 66Q8 46 32 46T60 66Z"/>
    <path fill="#e69a72" d="M26 39h12v10q-6 7-12 0Z"/>
    <path fill="#ffbd92" d="M18 27Q29 25 36 17Q39 25 46 27v4a14 14 0 0 1-28 0Z"/>
    <g fill="#342339"><circle cx="26" cy="31" r="1.6"/><circle cx="38" cy="31" r="1.6"/></g>
    <path d="M28 37q4 4 8 0" fill="none" stroke="#883635" stroke-width="2" stroke-linecap="round"/>
  </svg>
`);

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
