import { AlphabeticalIndex, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const crew = [
  ['Adler', 'Tess', 'Box office', '214'],
  ['Ames', 'Rose', 'Lighting', '407'],
  ['Arden', 'Kit', 'Stage door', '201'],
  ['Baker', 'Lena', 'Wardrobe', '318'],
  ['Bell', 'Otis', 'Fly tower', '433'],
  ['Brooks', 'Nell', 'Rehearsal room', '326'],
  ['Cano', 'Ari', 'Sound', '403'],
  ['Chan', 'Alice', 'Props', '312'],
  ['Devi', 'Rani', 'Scenic art', '310'],
  ['Doyle', 'John', 'Lighting', '409'],
  ['Egan', 'Noor', 'Music', '343'],
  ['Frost', 'Oscar', 'Rigging', '424'],
  ['Garza', 'Luz', 'Stage left', '440'],
  ['Grey', 'Hazel', 'Wigs', '316'],
  ['Hart', 'Jules', 'Ticketing', '211'],
  ['Hill', 'Bea', 'Stage right', '441'],
  ['Imai', 'Ren', 'Projection', '418'],
  ['Jones', 'Seth', 'Rigging', '427'],
  ['Kaur', 'Simran', 'Sound', '402'],
  ['Kim', 'Jin', 'Front of house', '207'],
  ['Lane', 'Tom', 'Props', '315'],
  ['Liu', 'Mia', 'Costume shop', '321'],
  ['Lopez', 'Alma', 'Wardrobe', '320'],
  ['Madden', 'Joe', 'Stage manager', '445'],
  ['March', 'Ada', 'Dress circle', '233'],
  ['Mills', 'Eva', 'Set design', '301'],
  ['Mori', 'Yuki', 'Music', '344'],
  ['Ng', 'Peter', 'Trap room', '420'],
  ['Olsen', 'Asta', 'Production', '222'],
  ['Patel', 'Ira', 'Scenic art', '311'],
  ['Pike', 'Nate', 'Rehearsal room', '327'],
  ['Reed', 'Helen', 'Foyer', '208'],
  ['Rossi', 'Leo', 'Stage door', '202'],
  ['Santos', 'Ines', 'Stage crew', '434'],
  ['Shah', 'Max', 'Costume shop', '322'],
  ['Singh', 'Kiran', 'Makeup', '319'],
  ['Stone', 'Cal', 'Band room', '336'],
  ['Taylor', 'Vera', 'Follow spot', '411'],
  ['Tran', 'Kai', 'Sound', '404'],
  ['Wall', 'Sam', 'Carpentry', '304'],
  ['West', 'Helen', 'Box office', '212'],
  ['Wilde', 'Finn', 'Wardrobe', '323'],
  ['Wu', 'An', 'Lighting', '408'],
];

const letters = [...new Set(crew.map(([surname]) => surname[0]))];

function Contacts({ letter }: { letter: string }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {crew
        .filter(([surname]) => surname.startsWith(letter))
        .map(([surname, first, desk, extension]) => (
          <li
            key={extension}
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
              <Typography variant="caption">{desk}</Typography>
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
