import { OfferList, type OfferGroup } from '@slop2gether/react';
import type { Example } from './gallery';

const lunch: OfferGroup[] = [
  {
    id: 'rolls',
    heading: 'Harbour rolls',
    intro: 'Served in a toasted split-top bun with a pot of slaw.',
    offers: [
      {
        id: 'crab',
        name: 'Cromer crab',
        includes: 'White crab meat, brown crab butter and lemon',
        price: '£12.50',
      },
      {
        id: 'haddock',
        name: 'Crisp haddock',
        includes: 'Beer batter, shredded lettuce and caper mayo',
        price: '£9.50',
      },
      {
        id: 'mackerel',
        name: 'Smoked mackerel',
        includes: 'Pickled cucumber, apple and horseradish cream',
        price: '£8.75',
      },
    ],
  },
  {
    id: 'sides',
    heading: 'On the side',
    offers: [
      {
        id: 'chips',
        name: 'Skin-on chips',
        includes: 'Seaweed salt and malt vinegar',
        price: '£3.50',
      },
      {
        id: 'whitebait',
        name: 'Fried whitebait',
        includes: 'Rye crumb, parsley and a lemon wedge',
        price: '£5.25',
      },
    ],
  },
];

export default {
  fullWidth: true,
  group: 'Layout',
  render: () => <OfferList groups={lunch} headingAs="h3" />,
  icon: 'M3 4h7 M3 8h12 M18 8h3 M3 11h10 M18 11h3 M3 16h6 M3 20h11 M18 20h3',
} satisfies Example;
