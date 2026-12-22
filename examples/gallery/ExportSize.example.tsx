import { useState } from 'react';
import { ExportSize, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

function RecordSleeve() {
  const [scale, setScale] = useState(2);
  return (
    <Stack style={{ maxWidth: '22rem' }}>
      <svg viewBox="0 0 320 320" role="img" aria-label="Drift single cover with a sun over waves">
        <rect width="320" height="320" fill="#243cce" />
        <circle cx="221" cy="159" r="77" fill="#ffde42" />
        <text x="16" y="79" fontSize="82" fontWeight="900" fill="#fff3d7">
          Drift
        </text>
        <g fill="none" stroke="#c7afff" strokeWidth="5">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} transform={`translate(0 ${i * 10})`} d="M0 152C110 72 210 272 320 182" />
          ))}
        </g>
      </svg>
      <ExportSize label="Cover PNG" width={800} height={800} scale={scale} onChange={setScale} />
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: RecordSleeve,
  icon: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M12 6v11m-4-4 4 4 4-4',
} satisfies Example;
