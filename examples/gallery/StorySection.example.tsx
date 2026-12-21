import { useId } from 'react';
import { StorySection } from '@slop2gether/react';
import type { Example } from './gallery';

const night = '#0c2032';
const light = '#ffedb5';
const red = '#ee5639';

function LighthouseAndCottage() {
  return (
    <>
      <path fill={light} opacity=".82" d="M105 99 480 254V319L406 320 105 109Z" />
      <path fill={night} d="M480 292 421 296 386 302 355 321 290 333 356 341 315 351 480 346Z" />
      <g transform="translate(405 282)">
        <path fill="#ab3b2b" d="M0-26H52L76 0H19Z" />
        <path fill={light} d="M-21 22V-2L0-26 21-2V22Z" />
        <path fill="#32677a" d="M21-2H75V22H21Z" />
        <path fill={night} d="M-27 2 0-30 27 2H21L0-22-21 2ZM39-32H46V-15H39ZM-5 5H5V22H-5Z" />
        <path fill={red} d="M-5-10H5V0H-5Z" />
        <path fill={light} d="M32 5H40V15H32ZM54 5H62V15H54Z" />
      </g>
      <g transform="translate(106 104)">
        <path fill={light} d="M-20 27H20L39 183H-39Z" />
        <path fill={red} d="M-23 51H23L28 91H-28ZM-33 131H33L39 181H-39Z" />
        <path fill={night} opacity=".58" d="M-20 27H20L22 44H-3L-9 183H-39Z" />
        <path
          fill={night}
          d="M-34 16H34L21 33H-21ZM-25-13 0-34 25-13ZM5 55H12V70H5ZM7 103H14V119H7Z"
        />
        <path stroke={night} strokeWidth="3" d="M0-47V-28M-18-13H18V16H-18Z" fill={light} />
        <path
          stroke={night}
          strokeWidth="2"
          d="M-6-13V16M6-13V16M-32 19V2H32V19M-32 9H32"
          fill="none"
        />
        <circle cy="-46" r="4" fill={red} />
      </g>
      <path
        fill={night}
        d="M0 267 56 258 94 269 155 267 176 289 205 298 215 322 250 338 92 347 166 364
           55 379 89 389 0 401ZM480 377 427 393 412 415 350 429 385 436 191 480H480Z
           M0 418 72 402 128 424 203 436 164 446 220 454 104 480H0Z"
      />
      <path
        fill="#366579"
        d="M155 267 176 289 205 298 163 294 128 276ZM212 320 242 336 180 316Z
           M0 301 62 281 107 294 61 291ZM72 402 128 424 32 416ZM426 396 480 381 439 399 412 415Z"
      />
    </>
  );
}

function Inlet() {
  const grain = useId();
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="A striped lighthouse casts a beam across the inlet onto a cottage attic window."
    >
      <filter id={grain}>
        <feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="480" height="480" fill="#184566" />
      <circle cx="359" cy="85" r="44" fill={light} />
      <path
        fill="#346d85"
        d="M0 43 90 38 24 48 53 49 0 52ZM480 74 387 82 447 82 369 96 480 89Z
           M480 103 274 116 341 117 302 123 480 115ZM0 174 203 161 103 177 155 177 0 190Z
           M0 220 363 191 251 210 480 191V300H0Z"
      />
      <path fill="#659498" d="M0 246 178 234 124 243 480 220V311H0ZM291 140 439 127 371 137Z" />
      <path fill={night} d="M0 257 98 230 217 275 259 262 305 270 417 224 480 211V330H0Z" />
      <path fill="#25788a" d="M0 290H480V480H0Z" />
      <path fill="#134662" d="M0 314 225 308 131 315 480 312V480H0Z" />
      {Array.from({ length: 68 }, (_, i) => (
        <path
          key={i}
          fill={i % 5 ? '#51a2a3' : light}
          d={`M${(i * 193) % 500} ${295 + ((i * 31) % 185)}l${20 + ((i * 27) % 70)} -3 -20 4Z`}
        />
      ))}
      <LighthouseAndCottage />
      <rect width="480" height="480" filter={`url(#${grain})`} opacity=".34" />
    </svg>
  );
}

function StorySectionDemo() {
  return (
    <StorySection
      headingAs="h3"
      heading="The night the light stood still"
      intro="I grew up in the path of a lighthouse beam."
      image={<Inlet />}
      caption="Our end of the inlet, seen from the old net loft."
      style={{ '--s2g-section-padding': 'var(--s2g-space-3) 0' }}
    >
      <p>
        Every twelve seconds a bar of light climbed the wall, crossed my bed and slipped down the
        stairs. I could read about six words of a book on each pass. Seven if there was dialogue.
      </p>
      <p>
        One night it stopped on the pillow beside my ear. I sat up and put my book in the light. For
        the first time in my life I could see the little ships printed in the margins.
      </p>
      <p>
        Downstairs, Dad was on the phone to the keeper. I heard him ask how long it would take to
        wind the weights back up. Then I heard his slippers on the stairs.
      </p>
      <p>
        He sat on the edge of my bed and took the book. “Where were we?” he said. We got through a
        whole chapter before the room went dark.
      </p>
    </StorySection>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: StorySectionDemo,
  icon: 'M3 4h18 M3 8h8v12H3z M14 8h7 M14 12h7 M14 16h7 M14 20h5',
} satisfies Example;
