import { useState } from 'react';
import { Button, Stack, TransformControls, type SelectionBox } from '@slop2gether/react';
import type { Example } from './gallery';

const initial = { x: 96, y: 58, width: 144, height: 64, angle: -24 };

function TransitPrint() {
  const [box, setBox] = useState<SelectionBox>(initial);
  return (
    <Stack style={{ maxWidth: '23rem' }}>
      <svg viewBox="0 0 336 180" role="img" aria-label="Satellite crossing a red sun">
        <rect width="336" height="180" fill="#192d58" />
        <circle cx="168" cy="90" r="76" fill="#ff5032" />
        <g
          transform={`translate(${box.x + box.width / 2} ${box.y + box.height / 2})
          rotate(${box.angle}) scale(${box.width / initial.width})`}
        >
          <path fill="#ffefd0" d="M-72-19h144v38H-72z" />
          <path
            stroke="#192d58"
            strokeWidth="3"
            d="M-58-19v38m14-38v38m14-38v38m60-38v38m14-38v38m14-38v38"
          />
          <rect x="-18" y="-32" width="36" height="64" fill="#192d58" />
          <circle r="10" fill="#ffefd0" />
        </g>
      </svg>
      <Stack direction="row" justify="space-between">
        <strong>Satellite</strong>
        <Button onClick={() => setBox(initial)}>Reset</Button>
      </Stack>
      <TransformControls bounds={box} minWidth={18} maxWidth={336} onChange={setBox} />
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: TransitPrint,
  icon: 'M3 3h7v7H3z M14 14h7v7h-7z M14 4h6v6m-10 10H4v-6',
} satisfies Example;
