import { RelatedReading } from '@slop2gether/react';
import type { Example } from './gallery';

const moon = 'https://science.nasa.gov/moon/';

function LunarPlate({ eclipse = false }: { eclipse?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 100" fill="#fbe8b6">
      <path fill="#142438" d="M0 0H180V100H0Z" />
      {Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={(i * 43) % 180} cy={(i * i * 7) % 101} r={i % 5 ? 0.5 : 1} />
      ))}
      {eclipse ? (
        <g transform="translate(90 50)">
          <circle r="42" fill="#ed8652" />
          <path fill="#b94428" d="M-39 15A42 42 0 0 1 36-22Q21 32-39 15Z" />
          <path
            fill="#782924"
            d="M-37-4Q-35-27-16-27L-8-18-15-9-13 3-24 13-27 4ZM4-15Q24-29 31-8L13 1Z"
          />
          <circle cx="-3" cy="27" r="4" />
          <circle cx="7" cy="17" r="2" />
        </g>
      ) : (
        <>
          <circle cx="90" cy="50" r="24" />
          <path d="M31 26a24 24 0 0 1 0 48a14 24 0 0 0 0-48M149 26a24 24 0 0 0 0 48a14 24 0 0 1 0-48" />
        </>
      )}
    </svg>
  );
}

function RelatedReadingDemo() {
  return (
    <RelatedReading
      heading="More on the Moon from NASA"
      headingAs="h3"
      style={{
        '--s2g-section-max-width': '45rem',
        '--s2g-section-padding': 'var(--s2g-space-3) 0',
      }}
      items={[
        {
          title: 'Why the Moon turns red during an eclipse',
          href: moon + 'eclipses/',
          summary: 'Follow sunlight through Earth’s atmosphere and into its shadow.',
          image: <LunarPlate eclipse />,
        },
        {
          title: 'The eight phases of the Moon',
          href: moon + 'moon-phases/',
          summary: 'Check tonight’s phase and see when to look for the next crescent.',
          image: <LunarPlate />,
        },
        {
          title: 'What a full Moon means for the tide',
          href: moon + 'tides/',
          summary: 'See how the Sun and Moon pull together twice a month.',
        },
      ]}
    />
  );
}

export default {
  group: 'Layout',
  fullWidth: true,
  render: RelatedReadingDemo,
  icon: 'M3 5h10M3 9h7M16 4h5v6h-5zM3 15h10M3 19h7M16 14h5v6h-5z',
} satisfies Example;
