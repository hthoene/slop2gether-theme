import { ImageGallery } from '@slop2gether/react';
import type { Example } from './gallery';

const paper = '#f9e9c7';
const ink = '#142635';

function swallow(x: number, y: number, scale: number, tilt: number) {
  return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${scale})" fill="${ink}">
    <path d="M92 -7 67 -8Q53 -28 27 -17Q-1 -85 -120 -126Q-65 -76 -56 -28L-41 -11
      -70 5 -175 -18 -93 20 -151 79 -58 31 -21 29Q54 111 169 91Q78 70 42 13L67 1Z"/>
    <path fill="${paper}" d="M41 -3Q8 -5 -29 18Q22 28 41 -3ZM-96 -107 -41 -54 -53 -73Z
      M-78 -95 -28 -52 -49 -75ZM47 37 121 84 81 67ZM35 40 95 83 63 65Z"/>
    <path fill="#f25732" d="M43 -3 65 0 42 12 33 11Z"/>
    <circle cx="54" cy="-11" r="2" fill="${paper}"/>
  </g>`;
}

function lake(color: string) {
  const ripples = Array.from({ length: 60 }, (_, i) => {
    const x = ((i * 139) % 640) - 48;
    const y = 273 + ((i * 47) % 127);
    return `M${x} ${y}l${25 + ((i * 19) % 92)} -3 -20 4Z`;
  });
  return `<path fill="${color}" d="M0 266 600 262V400H0Z"/>
    <path fill="${paper}" d="${ripples.join('')}"/>`;
}

function print(sky: string, scene: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 600 400">
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency=".54" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <rect width="600" height="400" fill="${sky}"/>
    ${scene}
    <rect width="600" height="400" filter="url(#grain)" opacity=".32"/>
  </svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

const prints = [
  {
    caption: 'First light, Lake Suwa',
    alt: 'Two swallows cross a vermilion sun above blue hills and a rippled lake.',
    src: print(
      paper,
      `
      <circle cx="384" cy="154" r="128" fill="#ed4526"/>
      <path fill="#579f9b" d="M0 165 81 181 154 215 240 235 390 207 485 226 600 172V280H0Z"/>
      <path fill="#174c64" d="M0 194 83 213 211 251 294 259 450 242 600 199V280H0Z"/>
      ${lake('#227789')}
      <path fill="${ink}" d="M0 237 42 246 154 274 0 287ZM600 224 473 254 400 267 600 276Z"/>
      ${swallow(223, 166, 1.06, -21)}
      ${swallow(415, 101, 0.42, -8)}
    `,
    ),
  },
  {
    caption: 'Wind in the reeds',
    alt: 'A swallow dives between curved reed heads in an apricot sky.',
    src: print(
      '#ffb05e',
      `
      <circle cx="170" cy="185" r="138" fill="${paper}"/>
      ${lake('#db5035')}
      ${swallow(268, 137, 1.08, 12)}
      <g fill="${ink}">
        <path id="reed" d="M0 0Q-5 -110 54 -214Q69 -264 142 -302L127 -285 154 -296
          Q90 -238 58 -211Q5 -109 7 0ZM5 -9Q15 -134 108 -151Q50 -136 5 -9Z"/>
        <use href="#reed" x="-35" y="406"/>
        <use href="#reed" transform="translate(85 455) scale(.8)"/>
        <use href="#reed" transform="translate(409 415) scale(1.25)"/>
        <use href="#reed" x="505" y="457"/>
      </g>
    `,
    ),
  },
  {
    caption: 'Beyond the pass',
    alt: 'Three swallows fly past a pale moon over snow streaks on a dark peak.',
    src: print(
      '#357895',
      `
      <circle cx="163" cy="134" r="93" fill="${paper}"/>
      <path fill="#e97054" d="M0 232 369 228 300 237 0 241ZM0 255 600 246V400H0Z"/>
      <path fill="${ink}" d="M0 322 130 289 285 224 399 135 428 135 526 214 600 249V400H0Z"/>
      <path fill="${paper}" d="M252 240 399 135 428 135 532 218 457 182 484 226 427 163
        421 190 408 157 344 247 379 177 305 242 346 197Z"/>
      <path fill="#39768a" d="M0 356 313 273 195 323 600 270V400H0Z"/>
      <path fill="${ink}" d="M0 361 143 347 340 381 600 315V400H0Z"/>
      ${swallow(128, 147, 0.65, -31)}
      ${swallow(285, 111, 0.36, -18)}
      ${swallow(374, 68, 0.21, -25)}
    `,
    ),
  },
];

function ImageGalleryDemo() {
  return <ImageGallery label="Swallows of Suwa" images={prints} autoPlayInterval={6000} />;
}

export default {
  group: 'Data',
  render: ImageGalleryDemo,
  icon: 'M3 4h18v12H3z M4 15l5-6 4 4 3-3 5 5 M3 20h4m3 0h4m3 0h4',
} satisfies Example;
