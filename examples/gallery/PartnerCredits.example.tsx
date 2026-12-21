import { PartnerCredits } from '@slop2gether/react';
import type { Example } from './gallery';

const lido = (
  <svg viewBox="0 0 84 54" fill="currentColor">
    <path d="M17 25a25 25 0 0 1 50 0Z" />
    <g fill="none" stroke="currentColor" strokeWidth="5">
      <path d="M2 35q10-8 20 0t20 0 20 0 20 0M2 48q10-8 20 0t20 0 20 0 20 0" />
    </g>
  </svg>
);

const reelbank = (
  <svg viewBox="0 0 206 44" fill="currentColor">
    <text
      x="9"
      y="39"
      transform="skewX(-11)"
      fontSize="48"
      fontWeight="900"
      letterSpacing="-2"
      textLength="195"
      lengthAdjust="spacingAndGlyphs"
    >
      Reelbank
    </text>
  </svg>
);

const booth = (
  <svg viewBox="0 0 80 70" fill="currentColor">
    <path d="M2 1h33v9L24 22c20 4 17 32-5 32C8 54 1 48 0 37h12c1 9 13 9 13 1 0-5-5-7-13-6v-8l11-12H2Z" />
    <path d="M45 1h32v11H55l-1 8c14-7 25 3 25 15 0 25-36 25-38 3h12c1 8 14 8 14-2 0-8-10-10-14-5H42Z" />
    <path d="M1 64h78" fill="none" stroke="currentColor" strokeWidth="9" strokeDasharray="8 6" />
  </svg>
);

const reed = (
  <svg viewBox="0 0 50 80" fill="currentColor">
    <path d="M0 0h8v55l-8 9Zm11 10h8v48l-8 9Zm10 10h8v43l-8 9Zm10-10h8v48l-8 9ZM42 0h8v55l-8 9Z" />
    <path d="M0 69q25 12 50 0v5q-25 12-50 0Z" />
  </svg>
);

function PartnerCreditsDemo() {
  return (
    <PartnerCredits
      headingAs="h3"
      heading="Midnight cinema at the lido"
      intro={
        <>
          Each June, the crew drains the pool and hangs a screen at the deep end. These partners
          brought <em>Metropolis</em> to the lido this year.
        </>
      }
      partners={[
        { id: 'lido', logo: lido, ratio: 84 / 54, name: 'North Pier Lido', contribution: 'Venue' },
        {
          id: 'reelbank',
          logo: reelbank,
          ratio: 206 / 44,
          name: 'Reelbank',
          contribution: '35 mm print',
        },
        { id: 'booth', logo: booth, ratio: 80 / 70, name: 'Booth 35', contribution: 'Projection' },
        {
          id: 'reed',
          logo: reed,
          ratio: 50 / 80,
          name: 'Reed Hall',
          contribution: 'Live organ score',
        },
      ]}
    />
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: PartnerCreditsDemo,
  icon: 'M2 6h20M2 10h5v5H2zM10 10h4v5h-4zM17 10h5v5h-5zM2 18h5m3 0h4m3 0h5',
} satisfies Example;
