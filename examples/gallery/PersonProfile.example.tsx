import { PersonProfile, Section, Stack } from '@slop2gether/react';
import { Idris, Nell, Ruth } from './canal-portraits';
import type { Example } from './gallery';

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
