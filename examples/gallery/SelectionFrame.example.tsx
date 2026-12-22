import { useState } from 'react';
import {
  Button,
  SelectionFrame,
  SelectionSize,
  Stack,
  type SelectionBox,
} from '@slop2gether/react';
import type { Example } from './gallery';

const original = { x: -72, y: 72, width: 144, height: 96, angle: 0 };

function PrintBlock() {
  const [block, setBlock] = useState<SelectionBox>(original);
  const [preview, setPreview] = useState<SelectionBox | null>(null);
  const bounds = preview ?? block;
  const size = { bounds, minWidth: 36, maxWidth: 216, onChange: setBlock };
  return (
    <Stack style={{ maxWidth: '24rem' }}>
      <div style={{ position: 'relative', height: 240, background: '#ffefd0', overflow: 'clip' }}>
        <div style={{ position: 'relative', left: '50%' }}>
          <svg
            role="img"
            aria-label="Two red carp on an indigo woodblock print"
            viewBox="0 0 144 96"
            width={bounds.width}
            height={bounds.height}
            style={{
              position: 'absolute',
              top: bounds.y,
              left: bounds.x,
              rotate: `${bounds.angle}deg`,
            }}
          >
            <rect width="144" height="96" fill="#192d58" />
            {[0, 180].map((angle) => (
              <g key={angle} transform={`rotate(${angle} 72 48)`}>
                <path
                  d="M8 16Q44 1 124 17M8 24Q56 8 136 27M8 32Q84 16 136 35"
                  fill="none"
                  stroke="#7998be"
                />
                <path
                  d="M18 34Q54 -3 103 34L129 16L124 35L129 48L103 38Q46 60 18 34"
                  fill="#ff5032"
                />
                <path
                  d="M44 21Q56 34 44 45M67 18Q80 31 68 45"
                  stroke="#ffefd0"
                  strokeWidth="5"
                  fill="none"
                />
                <circle cx="32" cy="33" r="3" fill="#192d58" />
              </g>
            ))}
          </svg>
          <SelectionFrame {...size} onPreview={setPreview} />
        </div>
      </div>
      <SelectionSize {...size} />
      <Stack direction="row" align="center" justify="space-between">
        <span style={{ flex: 1 }}>Corners resize. The round handle rotates.</span>
        <Button onClick={() => setBlock(original)}>Reset</Button>
      </Stack>
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: PrintBlock,
  icon: 'M6 5h12M6 19h12M4 7v10M20 7v10M2 3h4v4H2zM18 3h4v4h-4zM2 17h4v4H2zM18 17h4v4h-4z',
} satisfies Example;
