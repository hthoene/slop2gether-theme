import { PortfolioSection } from '@slop2gether/react';
import type { Example } from './gallery';

const ink = '#102838';
const paper = '#fff0cc';
const sea = '#468485';
const vermilion = '#ed542a';

function print(width: number, height: number, alt: string, artwork: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs>
      <filter id="cuts">
        <feTurbulence baseFrequency=".38" numOctaves="3" result="grain"/>
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="3"/>
      </filter>
      <pattern id="water" width="93" height="19" patternUnits="userSpaceOnUse">
        <path fill="${paper}" d="M4 3L51 1 36 4ZM46 9L86 6 76 9ZM9 15L39 13 31 16Z"/>
      </pattern>
      <pattern id="hatch" width="7" height="16" patternUnits="userSpaceOnUse">
        <path fill="${paper}" d="M0 16L7 0 2 16Z"/>
      </pattern>
      <path id="gull" d="M0 2Q9 0 14 6Q21-2 34 0Q20 4 14 11Q10 5 0 2"/>
    </defs>
    <rect width="100%" height="100%" fill="${paper}"/>
    <g fill="${ink}" filter="url(#cuts)">${artwork}</g>
  </svg>`;
  return (
    <img
      src={'data:image/svg+xml,' + encodeURIComponent(svg)}
      width={width}
      height={height}
      alt={alt}
    />
  );
}

const boat = print(
  540,
  360,
  'A dark fishing boat cuts across the orange reflection of a low sun.',
  `
  <circle cx="372" cy="111" r="85" fill="${vermilion}"/>
  <path fill="${sea}" d="M-5 72Q57 81 140 119L271 147H-5ZM545 98L465 115 404 143H545Z"/>
  <path d="M-2 92L58 109 92 126 197 142H540V364H-2Z"/>
  <path fill="${sea}" d="M0 148H540V315L272 282 0 343Z"/>
  <path fill="${vermilion}" d="M306 147H435L402 157 441 164 389 170 449 187 339 198
    450 212 337 228 464 248 305 260 400 279 321 272 244 230 313 190 259 157Z"/>
  <path fill="url(#water)" d="M0 144H540V360H0Z"/>
  <use href="#gull" x="170" y="52"/><use href="#gull" x="206" y="35"/>
  <use href="#gull" x="423" y="77"/>
  <path d="M46 187L119 197 278 191 364 169 326 229 94 237Z"/>
  <path fill="${vermilion}" d="M50 196Q204 223 358 183L346 202Q204 230 67 211Z"/>
  <path d="M110 194V114H202L218 197ZM99 108H210V118H99ZM126 111V87H146V111Z"/>
  <path fill="${paper}" d="M117 123H195L202 169H117Z"/>
  <path d="M126 130H141V158H126ZM148 130H164V158H148ZM172 130H188L192 158H172Z"/>
  <path stroke="${ink}" fill="none" stroke-width="3" d="M70 192L247 37 345 180M212 76H281"/>
  <path d="M240 209L245 27H250L253 209Z"/>
  <path fill="${vermilion}" d="M243 30L187 38 243 48Z"/>
  <path d="M21 243L355 224 279 249 331 255 148 267 262 276 127 279 66 259 122 254Z"/>
  <path fill="${paper}" d="M80 229L157 238 120 239 22 230ZM325 219L404 209 348 221 288 228Z"/>
  <path d="M0 310L84 283 102 300 160 311 204 340 333 360H0Z"/>
  <path fill="url(#hatch)" d="M0 319L78 288 101 316 66 310 0 344ZM109 308L157 315 191 342Z"/>
`,
);

const bird = print(
  270,
  360,
  'A black and white oystercatcher stands on red legs above the tide.',
  `
  <path fill="${sea}" d="M0 0H270V360H0Z"/>
  <path fill="url(#water)" d="M0 158H270V270H0Z"/>
  <path fill="${vermilion}" d="M132 202L125 284 92 289 133 290 142 201ZM166 199L180 272
    148 278 189 277 176 199Z"/>
  <path d="M255 207L204 148Q130 109 128 86C123 39 61 46 65 96L78 120
    Q38 207 141 218L208 203 251 222 242 208Z"/>
  <path fill="${paper}" d="M69 145Q119 165 147 146L228 208 195 198Q87 254 69 145Z"/>
  <path d="M105 148Q172 104 234 194L182 178 201 194Q134 181 105 148Z"/>
  <path fill="url(#hatch)" d="M121 147Q160 120 205 164L149 147 189 174Z"/>
  <path fill="${vermilion}" d="M6 105L75 81 84 94Z"/>
  <circle fill="${vermilion}" cx="93" cy="77" r="8"/><circle cx="94" cy="77" r="4"/>
  <path d="M0 292L60 270 87 285 190 262 271 277V361H0Z"/>
  <path fill="url(#hatch)" d="M18 298L56 280 88 292 122 287 38 327ZM101 325L203 274 265 287Z"/>
  <path fill="${paper}" d="M162 293L223 302 188 304ZM114 339L203 316 166 330Z"/>
`,
);

const marsh = print(
  840,
  240,
  'A pale tidal creek winds through the reeds below a flock of gulls.',
  `
  <path fill="${vermilion}" d="M0 0H840V93H0Z"/>
  <path d="M0 91L148 71 294 83 439 76 512 85 704 55 842 64V240H0Z"/>
  <path fill="${sea}" d="M0 95H840V125L610 130 493 155 180 134 0 153Z"/>
  <path fill="url(#water)" d="M0 96H840V143H0Z"/>
  <path fill="${paper}" d="M28 105Q864 95 467 138T754 240H90Q65 177 367 145T28 105Z"/>
  <path fill="${sea}" d="M180 240Q151 190 382 166Q301 213 596 240Z"/>
  <path fill="url(#hatch)" d="M0 215L52 147 45 178 100 149 81 175 194 155 0 240Z
    M493 165L567 149 531 172 614 140 602 182 703 135 670 177 840 110V225Z"/>
  <use href="#gull" x="287" y="31"/><use href="#gull" x="340" y="45"/>
  <use href="#gull" x="390" y="22"/><use href="#gull" x="235" y="48"/>
`,
);

function PortfolioSectionDemo() {
  return (
    <PortfolioSection
      heading="Estuary prints by Mara Bell"
      headingAs="h3"
      style={{ '--s2g-section-padding': 'var(--s2g-space-3) 0' }}
      projects={[
        {
          id: 'boat',
          image: boat,
          title: 'Last Boat In',
          details: 'Linocut, 45\u00a0×\u00a030\u00a0cm, 2026',
          weight: 1.5,
        },
        {
          id: 'bird',
          image: bird,
          title: 'Oystercatcher',
          details: 'Woodcut, 18\u00a0×\u00a024\u00a0cm, 2025',
          weight: 0.75,
        },
        {
          id: 'marsh',
          image: marsh,
          title: 'Salt Marsh at Dusk',
          details: 'Linocut, 70\u00a0×\u00a020\u00a0cm, 2024',
          weight: 3.5,
        },
      ]}
    />
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: PortfolioSectionDemo,
  icon: 'M3 4h11v9H3z M17 4h4v9h-4z M3 16h18v4H3z',
} satisfies Example;
