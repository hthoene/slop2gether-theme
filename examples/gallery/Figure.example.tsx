import { Figure, TextLink } from '@slop2gether/react';
import type { Example } from './gallery';

const draft =
  'https://www.oneren.org/culture/paisley-museum/heritage-on-your-doorstep/we-are-weavers/2-2-twill-weave/';

const twill = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="576" viewBox="0 0 480 288">
  <defs>
    <linearGradient id="warp">
      <stop stop-color="#0b253c"/>
      <stop offset=".35" stop-color="#4683a0"/>
      <stop offset=".8" stop-color="#195072"/>
      <stop offset="1" stop-color="#0c2539"/>
    </linearGradient>
    <linearGradient id="weft" x2="0" y2="1">
      <stop stop-color="#812c16"/>
      <stop offset=".3" stop-color="#ffad6e"/>
      <stop offset=".7" stop-color="#e96131"/>
      <stop offset="1" stop-color="#a43417"/>
    </linearGradient>
    <pattern id="twist" width="8" height="8" patternUnits="userSpaceOnUse">
      <path d="M-1 1L1 -1M0 8L8 0M7 9L9 7" stroke="#fff1d2" stroke-width="1.5" opacity=".23"/>
      <path d="M-1 5L5 -1M3 9L9 3" stroke="#210f14" opacity=".3"/>
    </pattern>
    <g id="pair">
      <rect x="1" width="30" height="64" fill="url(#warp)"/>
      <path d="M1 0H31V64H1Z" fill="url(#twist)"/>
    </g>
    <pattern id="row" width="128" height="32" patternUnits="userSpaceOnUse">
      <rect y="1" width="128" height="30" fill="url(#weft)"/>
      <path d="M0 1H128V31H0Z" fill="url(#twist)"/>
    </pattern>
    <pattern id="cloth" width="128" height="128" patternUnits="userSpaceOnUse">
      <rect width="128" height="128" fill="url(#row)"/>
      <use href="#pair"/>
      <use href="#pair" x="32" y="32"/>
      <use href="#pair" x="64" y="64"/>
      <use href="#pair" x="96" y="96"/>
      <use href="#pair" x="96" y="-32"/>
    </pattern>
    <filter id="fibres">
      <feTurbulence baseFrequency=".35" numOctaves="3" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
  <rect width="480" height="288" fill="#281813"/>
  <rect x="-32" y="-32" width="544" height="352" fill="url(#cloth)" filter="url(#fibres)"/>
</svg>`;

function FigureDemo() {
  return (
    <Figure
      caption={
        <>
          <strong>2/2 twill.</strong> Follow the orange yarn from left to right. Shifting the
          pattern by one thread on each row creates the diagonal ribs.
        </>
      }
      credit={
        <>
          Illustration by Slop2gether. Pattern from <TextLink href={draft}>Paisley Museum</TextLink>
          .
        </>
      }
    >
      <img
        src={'data:image/svg+xml,' + encodeURIComponent(twill)}
        width={960}
        height={576}
        alt="Orange yarn passes over two vertical blue threads, then under two, across each row."
      />
    </Figure>
  );
}

export default {
  group: 'Data',
  render: FigureDemo,
  icon: 'M3 3h18v13H3z M3 14l5-6 4 5 3-3 6 6 M3 20h13',
} satisfies Example;
