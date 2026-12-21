import { PhotoEssay } from '@slop2gether/react';
import type { Example } from './gallery';

const leaflets = Array.from({ length: 28 }, (_, i) => {
  const x = 5 + i * 3.8;
  const side = i % 2 ? 1 : -1;
  const size = Math.sqrt(1 - (i / 28) ** 2);
  return `<path transform="translate(${x} ${(-x * x) / 800}) scale(${size} ${side * size * 0.79})"
    d="M0 0Q-3 6 1 11L2 10Q3 16 7 19L7 17Q12 21 15 20Q12 17 12 13L11 14
      Q10 9 7 8L8 7Q5 3 0 0" opacity="${0.83 + Math.sin(i) * 0.16}"/>`;
});

const branches = Array.from({ length: 30 }, (_, i) => {
  const t = i / 30;
  const x = 118 + 65 * t * t;
  const y = 330 - 290 * t;
  const side = i % 2 ? 1 : -1;
  const size = (1 - t ** 2) * (0.82 + Math.sin(i * 0.16) * 0.15);
  const tilt = 12 + t * 38 + 4 * Math.cos(i * 2);
  return `<use href="#branch" transform="translate(${x} ${y}) scale(${side} 1)
    rotate(${-tilt}) scale(${size})"/>`;
});

function fern(width: number, height: number, transform: string, print = true) {
  const paper = print ? '#0a407e' : '#e8dca0';
  const plant = print ? '#f5f3df' : '#224b35';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"
    viewBox="0 0 ${width} ${height}">
    <defs>
      <g id="branch">
        <path d="M0 2Q58 -2 119 -17Q58 -4 0 -2Z"/>
        ${leaflets.join('')}
      </g>
      <filter id="paper">
        <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="5" result="wash"/>
        <feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3"/>
        <feBlend in2="wash" mode="multiply"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
    </defs>
    <rect width="100%" height="100%" fill="${paper}"/>
    <g transform="${transform}" fill="${plant}">
      <path d="M119 388Q115 358 115 330Q115 185 185 32Q121 185 121 330Q121 358 125 388Z"/>
      ${branches.join('')}
    </g>
    <rect width="100%" height="100%" filter="url(#paper)" opacity=".42"/>
  </svg>`;
  return { src: 'data:image/svg+xml,' + encodeURIComponent(svg), width, height };
}

const study = (
  <PhotoEssay
    label="A fern in sunlight, a cyanotype study"
    rows={[
      {
        ...fern(720, 300, 'translate(360 150) rotate(60) scale(1.7) translate(-150 -200)', false),
        alt: 'A green fern lies diagonally across pale yellow paper.',
        caption: (
          <>
            <strong>A fern in sunlight.</strong> Press the frond flat against light-sensitive paper
            under a sheet of glass. Each leaflet casts its own shadow.
          </>
        ),
      },
      [
        {
          ...fern(300, 400, 'translate(0 0)'),
          alt: 'The whole frond appears as a pale silhouette on blue.',
          caption: 'After a rinse in water, the exposed paper turns blue.',
        },
        {
          ...fern(600, 400, 'scale(6) translate(-135 -178)'),
          alt: 'Close view of the white leaflets with slivers of blue between their tips.',
          caption: 'Even the narrow gaps between the tips let sunlight through.',
          credit: 'Cyanotype illustrations by Slop2gether',
        },
      ],
    ]}
  />
);

export default {
  fullWidth: true,
  group: 'Data',
  render: () => study,
  icon: 'M3 3h18v7H3z M3 14h6v7H3z M13 14h8v7h-8z',
} satisfies Example;
