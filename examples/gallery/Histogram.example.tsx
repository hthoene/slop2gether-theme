import { useState } from 'react';
import { originalCrop, Slider } from '@slop2gether/react';
import type { Example } from './gallery';
import { samples } from './lunar-proofs';
import { ProofHistogram } from './photo-histogram';
import { photoFilter } from './photo-tools';

const photo = samples[3];

function PrintProof() {
  const [brightness, setBrightness] = useState(0);
  const values = { brightness, contrast: 0, saturate: 0 };
  return (
    <figure style={{ maxInlineSize: '22rem', margin: '0 auto' }}>
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        style={{ display: 'block', width: '100%', height: 'auto', filter: photoFilter(values) }}
      />
      <figcaption style={{ marginBlock: 'var(--s2g-space-3)' }}>
        <strong>{photo.title}</strong> · NASA Apollo 11
      </figcaption>
      <ProofHistogram photo={photo} edit={{ crop: originalCrop, values }} />
      <Slider
        label="Brightness"
        min={-100}
        max={100}
        value={brightness}
        onChange={(event) => setBrightness(event.currentTarget.valueAsNumber)}
      />
    </figure>
  );
}

export default {
  group: 'Data',
  render: PrintProof,
  icon: 'M3 4v16h18M6 17v-6h3v6m0 0V5h3v12m0 0V9h3v8m0 0v-4h3v4',
} satisfies Example;
