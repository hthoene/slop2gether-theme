import { useState } from 'react';
import { Button, PhotoAdjustments } from '@slop2gether/react';
import type { Example } from './gallery';
import { photoFilter, proofTools } from './photo-tools';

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
  const filter = photoFilter(values);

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
