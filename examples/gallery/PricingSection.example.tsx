import { useState } from 'react';
import { FormattedNumber, PricingSection, Stack, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const workshops = [
  {
    id: 'type',
    name: 'Letterpress',
    includes: '2 hours to set type and print 12 postcards',
    fee: 45,
  },
  { id: 'lino', name: 'Linocut', includes: '4 hours to carve a block and pull 6 prints', fee: 75 },
  {
    id: 'screen',
    name: 'Screen printing',
    includes: '6 hours to print 10 two-colour posters',
    fee: 120,
  },
];

function PricingSectionDemo() {
  const [student, setStudent] = useState(false);

  return (
    <Stack>
      <label className="row">
        <Switch checked={student} onChange={(event) => setStudent(event.currentTarget.checked)} />
        Student discount (20% off)
      </label>
      <PricingSection
        heading="Print workshops"
        headingAs="h3"
        intro="Prices are per person and include paper, ink and use of the studio tools."
        style={{ '--s2g-section-padding': 'var(--s2g-space-3) 0' }}
        offers={workshops.map(({ fee, ...workshop }) => ({
          ...workshop,
          price: (
            <FormattedNumber
              value={student ? fee * 0.8 : fee}
              locale="en-GB"
              options={{ style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }}
            />
          ),
        }))}
      />
    </Stack>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: PricingSectionDemo,
  icon: 'M3 5h10 M17 5h4 M3 12h7 M17 12h4 M3 19h12 M17 19h4',
} satisfies Example;
