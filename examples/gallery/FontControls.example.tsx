import { useState } from 'react';
import { FontControls, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

function ConcertTitle() {
  const [font, setFont] = useState({ fontSize: 64, fontWeight: 800, letterSpacing: 1 });
  return (
    <Stack style={{ maxWidth: '24rem' }}>
      <svg viewBox="0 0 300 128" role="img" aria-label="Coda at Silt Hall, 22 May">
        <rect width="300" height="128" fill="#ffde42" />
        <g fill="#161820">
          <text x="12" y="71" {...font}>
            Coda
          </text>
          <path d="M16 87h268v2H16z" />
          <g fontSize="14" fontWeight="700">
            <text x="16" y="113">
              SILT HALL
            </text>
            <text x="284" y="113" textAnchor="end">
              22 MAY
            </text>
          </g>
        </g>
      </svg>
      <FontControls
        aria-label="Concert title"
        value={font}
        ranges={{ fontSize: { min: 24, max: 80, step: 1 } }}
        onChange={setFont}
      />
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: ConcertTitle,
  icon: 'M4 8V4h16v4M12 4v12M8 16h8M3 20h18M3 18v4M21 18v4',
} satisfies Example;
