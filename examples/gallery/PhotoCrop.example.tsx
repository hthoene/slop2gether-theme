import { useState } from 'react';
import { Button, PhotoCrop, originalCrop, type PhotoCropValue } from '@slop2gether/react';
import type { Example } from './gallery';
import { downloadCrop } from './photo-export';

declare const cropPhotos: Record<string, string>;

const width = 1041;
const height = 1000;

const coverCrop: PhotoCropValue = {
  ...originalCrop,
  ratio: 4 / 5,
  zoom: 132,
  y: 62,
};

function CoverEditor() {
  const [crop, setCrop] = useState(coverCrop);
  const [image, setImage] = useState<HTMLImageElement>();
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--s2g-space-2)',
          padding: 'var(--s2g-space-2) var(--s2g-space-3)',
        }}
      >
        <strong>Lunar Journal</strong>
        <Button
          disabled={!image}
          variant="primary"
          onClick={() => image && downloadCrop(image, crop, 'lunar-journal.png')}
        >
          Save PNG
        </Button>
      </div>
      <PhotoCrop
        src={cropPhotos['earthrise/apollo8.jpg']}
        alt="Earth above the lunar horizon, photographed by the Apollo 8 crew"
        width={width}
        height={height}
        value={crop}
        onValueChange={setCrop}
        onLoad={(event) => {
          if (event.target instanceof HTMLImageElement) setImage(event.target);
        }}
      />
    </div>
  );
}

export default {
  group: 'Fields',
  render: CoverEditor,
  icon: 'M6 2v16h16M2 6h16v16M10 10h4v4h-4z',
} satisfies Example;
