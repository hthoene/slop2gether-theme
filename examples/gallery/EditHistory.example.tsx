import { useState } from 'react';
import { EditHistory } from '@slop2gether/react';
import type { Example } from './gallery';

const steps = [
  { id: 'open', label: 'Open piano drawing' },
  { id: 'disc', label: 'Add red disc' },
  { id: 'rotate', label: 'Tilt keyboard' },
  { id: 'title', label: 'Set album title' },
  { id: 'credit', label: 'Add trio credit' },
];

function Sleeve({ stage }: { stage: number }) {
  const ink = '#161616';
  const paper = '#ffeacc';
  return (
    <svg
      role="img"
      aria-label={`Off Beat sleeve · ${steps[stage]!.label}`}
      viewBox="0 0 400 400"
      style={{ display: 'block', width: '100%', background: paper }}
    >
      {stage >= 1 && <circle cx="266" cy="213" r="152" fill="#ed4428" />}
      <g transform={stage >= 2 ? 'rotate(-24 200 269)' : undefined}>
        <path fill={ink} d="M-120 210h640v135h-640z" />
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={i * 40 - 119} y="222" width="38" height="120" fill={paper} />
        ))}
        {Array.from({ length: 15 }, (_, i) =>
          [2, 6].includes(i % 7) ? null : (
            <rect key={i} x={i * 40 - 91} y="220" width="22" height="78" fill={ink} />
          ),
        )}
      </g>
      {stage >= 3 && (
        <text x="17" y="84" fontSize="84" fontWeight="850" letterSpacing="-1" fill={ink}>
          Off Beat
        </text>
      )}
      {stage >= 4 && (
        <text x="24" y="119" fontSize="19" fontWeight="700" letterSpacing="3" fill={ink}>
          THE RYE TRIO
        </text>
      )}
    </svg>
  );
}

function EditHistoryDemo() {
  const [currentId, setCurrentId] = useState('title');
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--s2g-space-4)',
        maxWidth: '40rem',
        marginInline: 'auto',
      }}
    >
      <div style={{ flex: '1 1 15rem', minWidth: 0 }}>
        <Sleeve stage={steps.findIndex(({ id }) => id === currentId)} />
      </div>
      <EditHistory
        aria-label="Off Beat sleeve history"
        steps={steps}
        currentId={currentId}
        onChange={setCurrentId}
        style={{ flex: '1 1 15rem' }}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: EditHistoryDemo,
  fullWidth: true,
  icon: 'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l4 2',
} satisfies Example;
