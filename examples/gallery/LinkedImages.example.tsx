import { useState } from 'react';
import { LinkedImages } from '@slop2gether/react';
import type { Example } from './gallery';

const frames = [
  {
    id: 'egret-3',
    height: 853,
    exposure: '11:31:00, 1/1600 s',
    alt: 'Snowy egret with prey at its bill tip',
  },
  {
    id: 'egret-4',
    height: 853,
    exposure: '11:31:31, 1/2000 s',
    alt: 'Snowy egret holding a small fish',
  },
];

function EgretFrames() {
  const [current, setCurrent] = useState(frames[0].id);
  return (
    <LinkedImages
      aria-label="Snowy egret frames"
      items={frames.map(({ id, height, exposure, alt }) => ({
        id,
        label: alt,
        width: 1280,
        height,
        image: <img src={`tideline/${id}.jpg`} alt={alt} draggable={false} />,
        caption: exposure,
      }))}
      currentId={current}
      onCurrentChange={setCurrent}
      style={{ '--s2g-linked-images-height': 'clamp(18rem, 70vw, 24rem)' }}
    />
  );
}

export default {
  group: 'Data',
  render: EgretFrames,
  icon: 'M2 5h9v14H2z M13 5h9v14h-9z M5 10h3 M6.5 8.5v3 M16 10h3 M17.5 8.5v3',
} satisfies Example;
