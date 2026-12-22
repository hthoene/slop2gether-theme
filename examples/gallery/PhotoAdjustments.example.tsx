import { useState } from 'react';
import { Button, PhotoAdjustments, type PhotoAdjustment } from '@slop2gether/react';
import type { Example } from './gallery';

const tools = [
  {
    id: 'brightness',
    label: 'Light',
    path:
      'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2' +
      'M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  },
  {
    id: 'contrast',
    label: 'Contrast',
    path: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 3v18a9 9 0 0 0 0-18Z',
  },
  {
    id: 'saturate',
    label: 'Color',
    path: 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM9 14a3 3 0 0 0 3 3',
  },
];

function proofTools(values: Record<string, number>): PhotoAdjustment[] {
  return tools.map(({ id, label, path }) => ({
    id,
    label,
    value: values[id],
    min: -100,
    max: 100,
    neutral: 0,
    formatValue: (value) => (value > 0 ? '+' + value : String(value)),
    icon: (
      <svg
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={id === 'contrast' ? 'currentColor' : 'none'}
        fillRule="evenodd"
      >
        <path d={path} />
      </svg>
    ),
  }));
}

function ProofHeader({ original, toggle }: { original: boolean; toggle: () => void }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 'var(--s2g-space-2)',
        padding: 'var(--s2g-space-2) var(--s2g-space-3)',
      }}
    >
      <strong>Earthrise</strong>
      <Button
        aria-pressed={original}
        variant={original ? 'primary' : 'secondary'}
        onClick={toggle}
        style={{ minInlineSize: '6rem' }}
      >
        Original
      </Button>
    </div>
  );
}

function PrintProof() {
  const [values, setValues] = useState<Record<string, number>>({
    brightness: -12,
    contrast: 0,
    saturate: 32,
  });
  const [original, setOriginal] = useState(false);
  const filter = tools.map(({ id }) => `${id}(${100 + values[id]}%)`).join(' ');

  return (
    <div
      style={{
        maxInlineSize: '24rem',
        marginInline: 'auto',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
        background: 'var(--s2g-surface)',
      }}
    >
      <ProofHeader original={original} toggle={() => setOriginal(!original)} />
      <PhotoAdjustments
        style={{ '--s2g-photo-preview-height': 'min(96.06cqi, max(6rem, 100dvh - 16rem))' }}
        tools={proofTools(values)}
        onValueChange={(id, value) => {
          setOriginal(false);
          setValues({ ...values, [id]: value });
        }}
      >
        <img
          src="earthrise/apollo8.jpg"
          alt="Blue Earth rising above the lunar horizon, photographed by the Apollo 8 crew"
          style={{ filter: original ? 'none' : filter }}
        />
      </PhotoAdjustments>
    </div>
  );
}

export default {
  group: 'Fields',
  render: PrintProof,
  icon: 'M3 3h18v13H3z M3 13l5-5 5 5 3-3 5 5 M3 20h5m5 0h8M8 18v4h5v-4z',
} satisfies Example;
