import { useState } from 'react';
import { ColorField, ColorSwatches, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

function PrintInks() {
  const [inks, setInks] = useState([
    { id: 'key', label: 'Key', color: '#161820' },
    { id: 'sky', label: 'Sky', color: '#6062db' },
    { id: 'sun', label: 'Sun', color: '#ffb52e' },
    { id: 'paper', label: 'Paper', color: '#fff3d7' },
  ]);
  const [id, select] = useState('sky');
  const current = inks.find((ink) => ink.id === id)!;
  return (
    <Stack style={{ maxWidth: '26rem' }}>
      <ColorSwatches aria-label="Print inks" items={inks} value={id} onValueChange={select} />
      <ColorField
        key={id}
        label={'Edit ' + current.label}
        value={current.color}
        onValueChange={(color) =>
          setInks(inks.map((ink) => (ink.id === id ? { ...ink, color } : ink)))
        }
      />
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: PrintInks,
  icon: 'M3 4h8v8H3z M13 4h8v8h-8z M3 16h8v4H3z M14 18l2 2 5-5',
} satisfies Example;
