import { MagazineIndex, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const archive = 'https://publicdomainreview.org';

function MagazineIndexDemo() {
  return (
    <Stack gap="large">
      <Stack direction="row" justify="space-between" gap="small">
        <Typography as="h3" variant="heading">
          Early photography
        </Typography>
        <Typography>Selected from The Public Domain Review</Typography>
      </Stack>
      <MagazineIndex
        headingAs="h4"
        lead={{
          title: 'How Anna Atkins printed a book with seaweed and sunlight',
          href: archive + '/essay/anna-atkins-cyanotypes/',
          summary:
            'A torn tip, a knot of roots. Every flaw in a strand of seaweed left its mark ' +
            'when Atkins laid it on light-sensitive paper. What can we learn from the white ' +
            'shapes she left on those blue pages?',
          meta: 'Essay by Paige Hirschey',
        }}
        stories={[
          {
            title: 'A snowflake under Wilson Bentley’s microscope',
            href: archive + '/essay/the-snowflake-man-of-vermont/',
            summary: 'How a Vermont farmer caught a crystal on camera before it melted.',
          },
          {
            title: 'A tennis swing, frame by frame',
            href: archive + '/collection/tennis-with-muybridge-1887/',
            meta: 'Six plates by Eadweard Muybridge, 1887',
          },
          {
            title: 'The disappearing faces of Mathew Brady’s studio',
            href: archive + '/collection/decayed-daguerreotypes/',
            meta: 'Decaying daguerreotypes',
          },
        ]}
      />
    </Stack>
  );
}

export default {
  group: 'Layout',
  fullWidth: true,
  render: MagazineIndexDemo,
  icon: 'M3 4h18v16H3z M13 4v16 M6 8h4 M6 11h4 M6 14h2 M16 8h2 M16 12h2 M16 16h2',
} satisfies Example;
