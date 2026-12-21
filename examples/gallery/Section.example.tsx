import { useState } from 'react';
import { Section, Stack, Switch, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const intro =
  'Turn one sheet of A4 into an eight-page zine. Bring a poem or sketches for the studio copier.';

function FoldingGuide() {
  return (
    <figure style={{ margin: 0 }}>
      <svg
        viewBox="0 0 300 212"
        width="100%"
        style={{ maxWidth: '18rem' }}
        role="img"
        aria-label="Page layout. Top row upside down, 5, 4, 3, 2. Bottom row upright, 6, 7, 8, 1."
      >
        <g fill="none" stroke="currentColor">
          <rect x="1" y="1" width="298" height="210" />
          <path d="M75 1v210 M150 1v210 M225 1v210 M1 106h298" strokeDasharray="4 4" />
          <path d="M75 106h150" strokeWidth="4" />
        </g>
        <g textAnchor="middle" fill="currentColor" fontSize="24">
          {[2, 3, 4, 5, 6, 7, 8, 1].map((page, index) => (
            <text
              key={page}
              x={37.5 + (index % 4) * 75}
              y="167"
              transform={index < 4 ? 'rotate(180 150 106)' : undefined}
            >
              {page}
            </text>
          ))}
        </g>
      </svg>
      <figcaption>
        <Typography as="span" variant="caption">
          Fold along the dashed lines. Cut the solid line in the middle.
        </Typography>
      </figcaption>
    </figure>
  );
}

function SectionDemo() {
  const [showIntro, setShowIntro] = useState(true);
  return (
    <div className="field-demo">
      <label className="row">
        Show introduction
        <Switch
          checked={showIntro}
          onChange={(event) => setShowIntro(event.currentTarget.checked)}
        />
      </label>
      <Section
        heading="Fold a pocket zine"
        headingAs="h3"
        intro={showIntro && intro}
        style={{
          '--s2g-section-padding': 'var(--s2g-space-3) 0',
          '--s2g-section-max-width': '32rem',
        }}
      >
        <Stack>
          <div>
            <strong>
              <time dateTime="2027-03-06T10:00">Saturday 6 March, 10 am–noon</time>
            </strong>
            <br />
            North Pier Print Room, table 3
          </div>
          <FoldingGuide />
        </Stack>
      </Section>
    </div>
  );
}

export default {
  group: 'Layout',
  render: SectionDemo,
  icon: 'M4 4h10v4H4z M4 13h16 M4 17h16 M4 21h10',
} satisfies Example;
