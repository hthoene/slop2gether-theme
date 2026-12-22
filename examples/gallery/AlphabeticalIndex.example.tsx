import { AlphabeticalIndex, Typography } from '@slop2gether/react';
import { crew } from './orchard-crew';
import type { Example } from './gallery';

const letters = [...new Set(crew.map(({ surname }) => surname[0]))];

function Contacts({ letter }: { letter: string }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {crew
        .filter(({ surname }) => surname.startsWith(letter))
        .map(({ id, surname, first, role, extension }) => (
          <li
            key={id}
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) auto',
              alignItems: 'baseline',
              columnGap: 'var(--s2g-space-2)',
              padding: 'var(--s2g-space-3)',
              borderBlockEnd: 'var(--s2g-border-width) solid var(--s2g-border)',
            }}
          >
            <div>
              {first} <strong>{surname}</strong>
              <Typography variant="caption">{role}</Typography>
            </div>
            <span>{extension}</span>
          </li>
        ))}
    </ul>
  );
}

function AlphabeticalIndexDemo() {
  return (
    <div
      style={{
        maxInlineSize: '24rem',
        marginInline: 'auto',
        overflow: 'clip',
        borderRadius: 'var(--s2g-radius-lg)',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        background: 'var(--s2g-page)',
      }}
    >
      <div style={{ padding: 'var(--s2g-space-3)' }}>
        <Typography as="h3" variant="title">
          Crew contacts
        </Typography>
        <Typography variant="caption">Orchard Theatre · Desk extensions</Typography>
      </div>
      <AlphabeticalIndex
        label="Crew contacts"
        indexLabel="Jump to surname"
        heading="h4"
        groups={letters.map((letter) => ({
          id: letter,
          label: letter,
          children: <Contacts letter={letter} />,
        }))}
      />
    </div>
  );
}

export default {
  group: 'Navigation',
  render: AlphabeticalIndexDemo,
  icon: 'M3 11l3-8 3 8M4 8h4M3 14h6l-6 7h6M13 5h8M13 12h8M13 19h8',
} satisfies Example;
