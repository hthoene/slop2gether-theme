import { useState } from 'react';
import { MediaBrowser, type MediaBrowserItem, Typography } from '@slop2gether/react';
import { Idris, Ruth } from './canal-portraits';
import type { Example } from './gallery';
import { Kingfisher } from './kingfisher';
import { NorthPoint } from './north-point';

function Surf() {
  return (
    <svg viewBox="0 0 300 200">
      <rect width="300" height="200" fill="#123f54" />
      <g stroke="#80bdb2" strokeWidth="2">
        {Array.from({ length: 100 }, (_, index) => {
          const swell = 38 + 19 * Math.sin(index / 6) + 10 * Math.cos(index / 11);
          const height = swell * (0.25 + 0.75 * Math.abs(Math.sin(index * 17)));
          const x = 1.5 + index * 3;
          return <path key={index} d={`M${x} ${100 - height}v${2 * height}`} />;
        })}
      </g>
    </svg>
  );
}

const video = { format: 'ProRes 422', details: '4K · 24 fps' };
const portrait = { format: 'PNG', details: '2048 × 2048 px', duration: 'Still' };
const files: MediaBrowserItem[] = [
  {
    id: 'coast',
    name: 'First light.mov',
    thumbnail: <NorthPoint ink="both" />,
    duration: '00:18',
    ...video,
  },
  { id: 'ruth', name: 'Ruth.png', thumbnail: <Ruth />, ...portrait },
  { id: 'reeds', name: 'Kingfisher.mov', thumbnail: <Kingfisher />, duration: '00:07', ...video },
  {
    id: 'surf',
    name: 'Breakers.wav',
    thumbnail: <Surf />,
    format: 'PCM',
    details: '48 kHz · Stereo',
    duration: '02:16',
  },
  {
    id: 'point',
    name: 'North Point.mov',
    thumbnail: <NorthPoint ink="blue" />,
    format: 'H.264',
    details: '1080p · 24 fps',
    duration: '01:05',
  },
  { id: 'idris', name: 'Idris.png', thumbnail: <Idris />, ...portrait },
];

function MediaBrowserDemo() {
  const [selected, setSelected] = useState(['coast', 'surf']);
  return (
    <div style={{ maxWidth: '46rem', marginInline: 'auto' }}>
      <Typography variant="heading" as="h3" style={{ marginBlockEnd: 'var(--s2g-space-3)' }}>
        North Point · Opening sequence
      </Typography>
      <MediaBrowser
        aria-label="Opening sequence files"
        items={files}
        selectedIds={selected}
        onSelectionChange={setSelected}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: MediaBrowserDemo,
  fullWidth: true,
  icon: 'M2 4h20v16H2zM2 15l5-5 5 5 3-3 7 7M16 8h1v1h-1z',
} satisfies Example;
