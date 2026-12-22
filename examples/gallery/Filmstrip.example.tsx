import { useState } from 'react';
import { Filmstrip } from '@slop2gether/react';
import type { Example } from './gallery';
import { samples } from './lunar-proofs';

const frames = samples.map(({ src, title }) => ({
  value: src,
  label: title,
  preview: <img loading="lazy" src={src} alt="" />,
}));

function ApolloFrames() {
  const [src, select] = useState(samples[0].src);
  const index = samples.findIndex((photo) => photo.src === src);
  const photo = samples[index];
  return (
    <figure style={{ maxInlineSize: '26rem', margin: '0 auto' }}>
      <img
        src={src}
        alt={photo.alt}
        style={{
          display: 'block',
          width: '100%',
          aspectRatio: '4 / 3',
          objectFit: 'contain',
          background: 'var(--s2g-surface-sunken)',
          borderRadius: 'var(--s2g-radius-md)',
        }}
      />
      <figcaption>
        <div
          role="status"
          aria-atomic="true"
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 'var(--s2g-space-2)',
            marginBlock: 'var(--s2g-space-2)',
          }}
        >
          <span>
            <strong>{photo.title}</strong> · NASA Apollo {src.startsWith('earthrise/') ? 8 : 11}
          </span>
          <span style={{ whiteSpace: 'nowrap' }}>
            {index + 1} / {frames.length}
          </span>
        </div>
      </figcaption>
      <Filmstrip
        label="Apollo photographs"
        items={frames}
        value={src}
        onValueChange={select}
        style={{ '--s2g-filmstrip-size': '4rem' }}
      />
    </figure>
  );
}

export default {
  group: 'Navigation',
  render: ApolloFrames,
  icon: 'M2 5h20v14H2zM2 9h20M2 15h20M8 5v14M16 5v14',
} satisfies Example;
