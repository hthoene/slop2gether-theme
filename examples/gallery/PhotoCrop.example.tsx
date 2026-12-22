import { useState } from 'react';
import {
  Button,
  PhotoCrop,
  photoCropRect,
  originalCrop,
  type PhotoCropValue,
} from '@slop2gether/react';
import type { Example } from './gallery';

declare const cropPhoto: string;

const width = 1041;
const height = 1000;

function downloadCover(image: HTMLImageElement, crop: PhotoCropValue) {
  const rect = photoCropRect(width, height, crop);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(rect.width);
  canvas.height = Math.round(rect.height);
  const context = canvas.getContext('2d')!;
  context.scale(canvas.width / rect.width, canvas.height / rect.height);
  context.translate(
    rect.maxX / 2 - rect.x + rect.width / 2,
    rect.maxY / 2 - rect.y + rect.height / 2,
  );
  context.rotate((crop.rotation * Math.PI) / 180);
  context.drawImage(image, -width / 2, -height / 2);
  const link = document.createElement('a');
  link.href = canvas.toDataURL();
  link.download = 'lunar-journal.png';
  link.click();
}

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
          onClick={() => image && downloadCover(image, crop)}
        >
          Save PNG
        </Button>
      </div>
      <PhotoCrop
        src={cropPhoto}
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
