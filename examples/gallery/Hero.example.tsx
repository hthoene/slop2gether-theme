import { useId, useState } from 'react';
import { Hero, SegmentedControl } from '@slop2gether/react';
import type { Example } from './gallery';

const paper = '#f6edda';
const blue = '#123f54';
const red = '#df472b';

function Headland() {
  return (
    <g fill={blue}>
      <path d="M398 216 411 100H444L460 213Z" />
      <path fill={paper} d="M405 206 414 105H430L436 206Z" />
      <path d="M401 97H454L447 104H407ZM410 75 426 59V50H429V59L445 75Z" />
      <path
        d="M412 77V96M443 77V96M428 77V96M416 126V136M414 162V172"
        stroke={blue}
        strokeWidth="5"
      />
      <path d="M456 203V171L477 155 510 157 530 175V208ZM366 213V185L386 170 403 185V210Z" />
      <path fill={paper} d="M461 201V174L477 161 491 174V201ZM371 206V187L386 176 398 187V202Z" />
      <path d="M469 203V181H479V203ZM379 205V190H386V205Z" />
      <path
        d="M600 145 571 155 564 173 541 177 522 192 473 198 441 194 383 201 360 211
        325 215 302 233 268 240 255 253 215 267 201 281 380 280 600 330Z"
      />
      <path
        fill={paper}
        d="M265 259 306 237 356 221 313 240ZM327 250 376 216 419 207 380 221Z
        M376 246 411 218 459 204 423 221ZM450 249 494 211 535 199 504 214Z
        M502 251 556 199 586 187 566 200ZM541 254 593 205 578 227Z"
      />
    </g>
  );
}

function Sea() {
  return (
    <g fill={blue}>
      <path
        d="M0 217 162 215 75 220 0 222ZM0 229 109 226 48 231 0 232ZM0 244 135 236 73 244 0 249Z
        M0 260 107 252 63 259 0 265ZM0 278 72 268 42 277 0 283Z"
      />
      <path d="M0 308Q132 253 282 269T600 232V400H0Z" />
      <g fill={paper}>
        <path d="M0 318Q116 259 278 275Q122 270 0 330ZM0 340Q92 290 191 287Q84 303 0 355Z" />
        <path d="M600 246Q456 305 226 284Q455 318 600 257ZM600 280Q465 325 310 308Q476 335 600 292Z" />
        <path d="M0 389Q117 294 328 330T600 316V329Q486 366 326 339T0 398Z" />
        <path d="M85 400Q142 335 285 348Q172 349 110 400ZM198 400Q241 360 381 375Q259 349 172 400Z" />
        <path d="M600 353Q492 386 304 355Q492 397 600 364ZM600 384 504 400H562L600 393Z" />
      </g>
    </g>
  );
}

const subject: Record<string, string> = {
  both: 'A red sun reflected in the sea below a blue lighthouse',
  blue: 'Lighthouse on a rocky coast above rolling waves',
  red: 'Low sun and its broken reflection on the water',
};

function NorthPoint({ ink }: { ink: string }) {
  const grain = useId();
  return (
    <svg role="img" aria-label={subject[ink]} viewBox="0 0 600 400">
      <rect width="600" height="400" fill={paper} />
      {ink !== 'blue' && (
        <g fill={red}>
          <path d="M126 211A110 110 0 1 1 304 211Z" />
          <path
            d="M116 217 302 215 272 222 167 224ZM131 230 286 226 233 233 155 234Z
            M145 241 256 238 218 246 134 247ZM117 255 232 250 174 260 98 261ZM79 272 203 264 126 277Z"
          />
        </g>
      )}
      {ink !== 'red' && (
        <>
          <path
            fill={blue}
            d="M32 107Q56 99 72 108Q81 90 107 88Q84 98 75 117Q59 107 32 107Z
            M83 66Q101 63 112 72Q125 61 141 63Q121 69 112 80Q103 70 83 66Z
            M45 55Q59 53 69 59Q74 49 90 46Q77 52 70 65Q59 57 45 55Z"
          />
          <Headland />
          <Sea />
        </>
      )}
      <filter id={grain}>
        <feTurbulence baseFrequency="0.6" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="600" height="400" filter={`url(#${grain})`} opacity=".24" />
    </svg>
  );
}

function HeroDemo() {
  const [ink, setInk] = useState('both');
  return (
    <Hero
      headingAs="h3"
      heading="North Point at dusk"
      description={
        'One linocut, two blocks. View the red block alone to see how a few slivers of ink ' +
        'catch the light on the water.'
      }
      actions={
        <SegmentedControl
          label="Print layers"
          items={[
            { value: 'both', label: 'Both inks' },
            { value: 'red', label: 'Red' },
            { value: 'blue', label: 'Blue' },
          ]}
          value={ink}
          onValueChange={setInk}
        />
      }
      media={<NorthPoint ink={ink} />}
    />
  );
}

export default {
  group: 'Layout',
  render: HeroDemo,
  icon: 'M3 5h18v14H3z M6 9h5 M6 12h3 M6 15h4 M13 16l2-4 3 4z',
} satisfies Example;
