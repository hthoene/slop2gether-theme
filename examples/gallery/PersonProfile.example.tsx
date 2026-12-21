import { useId, type ReactNode } from 'react';
import { PersonProfile, Section, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

const ink = '#182a36';
const paper = '#fff0cc';
const vermilion = '#dc472e';

function Woodcut({ ground, children }: { ground: string; children: ReactNode }) {
  const grain = useId();
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <filter id={grain}>
        <feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="120" height="120" fill={ground} />
      {children}
      <rect width="120" height="120" filter={`url(#${grain})`} opacity=".28" />
    </svg>
  );
}

function Ruth() {
  return (
    <Woodcut ground="#edac42">
      <path fill={ink} d="M25 92Q8 79 21 55C4 48 10 25 29 27C49-4 94 13 93 47L80 85Z" />
      <path fill="#f58957" d="M41 57 77 69 70 97 40 95Z" />
      <path fill={paper} d="M58 31 84 26 89 47 100 59 91 61Q91 91 68 81L50 68 42 57Z" />
      <path fill={ink} d="M24 50Q26 4 70 13L88 25 69 42 70 35 52 54 51 65 34 56Z" />
      <path fill="#f58957" d="M50 54C36 40 31 64 48 65ZM72 55 83 63 65 61Z" />
      <path fill={ink} d="M73 44 85 40 86 43ZM83 49 75 50 83 52ZM90 68 79 67Q85 72 90 68" />
      <circle cx="45" cy="68" r="5" fill={paper} />
      <path fill={vermilion} d="M0 120Q8 93 33 87L36 74 75 91 74 99 104 120Z" />
      <path fill={paper} d="M29 88 71 103 41 96 55 120H44ZM9 119 28 101 15 119Z" />
      <path fill="#edac42" d="M30 37Q37 17 61 19Q42 22 30 37M39 39 67 21 46 37Z" />
    </Woodcut>
  );
}

function Idris() {
  return (
    <Woodcut ground="#80bdb2">
      <path fill="#ab5033" d="M35 32 91 38 86 94 40 99 43 79 30 61 22 59 33 43Z" />
      <path fill="#e88a4e" d="M37 34 63 42 56 56 44 61 22 59 33 45Z" />
      <path
        fill={ink}
        d="M33 36C18 27 33 14 43 16Q51 2 65 12Q82 5 89 21Q106 24 96 38
        Q105 50 87 68L74 57 63 60 65 37ZM30 62 47 65 67 56 82 66 66 79Q27 99 30 62"
      />
      <path fill="#ab5033" d="M67 52C83 36 85 62 68 62Z" />
      <path fill={ink} d="M36 43 52 45 39 40ZM37 49 44 51 37 53Z" />
      <path fill={paper} d="M31 68 43 68Q39 73 31 68M40 43 72 49 42 46Z" />
      <circle cx="40" cy="51" r="10" stroke={paper} strokeWidth="2" fill="none" />
      <path fill={ink} d="M4 120Q15 96 42 92L85 81Q112 90 120 120Z" />
      <path fill={paper} d="M35 92 44 87 56 99 89 77 97 89 63 111 56 101 45 111Z" />
      <path fill="#80bdb2" d="M36 26 51 16 42 26ZM51 24 68 16 58 26ZM81 34 88 27 86 38Z" />
    </Woodcut>
  );
}

function Nell() {
  return (
    <Woodcut ground="#ef7656">
      <path fill={ink} d="M5 93C25 67 9 44 38 24Q74 2 92 36L102 90Z" />
      <path fill="#df7942" d="M46 66 70 67 76 99 42 96Z" />
      <path fill={paper} d="M38 43 54 29 86 38 79 71Q51 97 37 63Z" />
      <path fill={ink} d="M26 50Q27 17 68 21L92 41 81 83 71 44 61 36 50 45 54 37Z" />
      <path fill="#df7942" d="M53 51 48 62 56 63ZM67 58 71 63 60 62Z" />
      <path fill={ink} d="M39 51 47 52 43 54ZM59 51 69 50 63 54ZM57 47 66 44 69 47Z" />
      <path fill={vermilion} d="M46 67 61 66Q54 74 46 67" />
      <path fill="#2c7273" d="M25 36Q35 1 74 14Q89 18 95 39L72 29 37 34Z" />
      <path
        fill={paper}
        d="M17 40 51 21 92 27 104 40 60 29ZM2 120Q4 94 41 82L58 100 76 81
        Q115 95 119 120Z"
      />
      <path
        fill="#2c7273"
        d="M12 101 46 92 50 96 8 108ZM6 113 99 91 106 96 4 119Z
        M30 120 111 101 115 106 58 120ZM82 120 117 112 120 117 103 120Z"
      />
    </Woodcut>
  );
}

function CanalGuide() {
  return (
    <>
      <Section heading="Towpath reporting" headingAs="h3" style={{ '--s2g-section-padding': '0' }}>
        <Stack gap="large">
          <PersonProfile
            name="Ruth Bell"
            headingAs="h4"
            jobTitle="Guide editor"
            portrait={<Ruth />}
          >
            Ruth grew up above the lock office at Mill End. She walks the canal each spring to check
            every turn in the guide.
          </PersonProfile>
          <PersonProfile
            name="Idris Lane"
            headingAs="h4"
            jobTitle="Oral historian"
            portrait={<Idris />}
          >
            A former boatbuilder, Idris recorded the last three families to carry coal through Hare
            Hill Tunnel.
          </PersonProfile>
        </Stack>
      </Section>
      <Section
        heading="Fold-out map"
        headingAs="h3"
        style={{ '--s2g-section-padding': 'var(--s2g-space-8) 0 0' }}
      >
        <PersonProfile name="Nell Park" headingAs="h4" jobTitle="Printmaker" portrait={<Nell />}>
          Nell cuts the canal into one block of lino and the towpath into another. She also made
          these portraits.
        </PersonProfile>
      </Section>
    </>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: CanalGuide,
  icon: 'M3 4h18v16H3z M6 16q3-5 6 0 M11 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M15 9h3 M15 13h3',
} satisfies Example;
