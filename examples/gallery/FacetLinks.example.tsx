import { useState } from 'react';
import { FacetLinks } from '@slop2gether/react';
import type { Example } from './gallery';

const lamps = [
  { name: 'Miner’s lamp', made: 'Brass', lit: 'Oil' },
  { name: 'Ship’s binnacle lamp', made: 'Brass', lit: 'Oil' },
  { name: 'Carriage lamp', made: 'Brass', lit: 'Candle' },
  { name: 'Finger lamp', made: 'Glass', lit: 'Oil' },
  { name: 'Night light', made: 'Glass', lit: 'Candle' },
  { name: 'Festival lantern', made: 'Paper', lit: 'Candle' },
  { name: 'Darkroom lamp', made: 'Glass', lit: 'Electricity' },
];

const facets = [
  { key: 'made', label: 'Made of', values: ['Brass', 'Glass', 'Paper'] },
  { key: 'lit', label: 'Lit with', values: ['Oil', 'Candle', 'Electricity'] },
] as const;

type Choice = { made?: string; lit?: string };

function matching({ made, lit }: Choice) {
  return lamps.filter((lamp) => (!made || lamp.made === made) && (!lit || lamp.lit === lit));
}

function FacetLinksDemo() {
  const [choice, setChoice] = useState<Choice>({ made: 'Glass' });
  const matches = matching(choice);
  return (
    <div className="field-demo">
      {facets.map(({ key, label, values }) => (
        <FacetLinks
          key={key}
          label={label}
          style={{ '--s2g-facet-links-label-width': '4.5rem' }}
          // In an app these links change the address. The demo keeps the gallery's own.
          onClick={(event) => {
            const link = event.target instanceof Element && event.target.closest('a[href]');
            if (!link) return;
            event.preventDefault();
            const value = link.querySelector('.s2g-facet-links-label')!.textContent;
            setChoice({ ...choice, [key]: choice[key] === value ? undefined : value });
          }}
          items={values.map((value) => ({
            label: value,
            count: matching({ ...choice, [key]: value }).length,
            current: choice[key] === value,
            href: '#example-facet-links',
          }))}
        />
      ))}
      <p role="status">
        {matches.length} {matches.length === 1 ? 'lamp' : 'lamps'}:{' '}
        {matches.map(({ name }) => name).join(', ')}
      </p>
    </div>
  );
}

export default {
  group: 'Navigation',
  render: FacetLinksDemo,
  icon: 'M3 6h4 M10 6h11 M3 12h4 M10 12h6 M3 18h4 M10 18h9',
} satisfies Example;
