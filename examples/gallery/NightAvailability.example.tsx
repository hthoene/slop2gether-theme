import { useState } from 'react';
import { NightAvailability, SegmentedControl, type StayChoice } from '@slop2gether/react';
import type { Example } from './gallery';

const pitches = [
  { id: 'orchard', name: 'Orchard pitch', details: 'Tent, no power', price: 14, minNights: 1 },
  { id: 'brook', name: 'Brook pitch', details: 'Camper, 16 A power', price: 23, minNights: 2 },
  { id: 'wagon', name: 'Hay wagon', details: 'Two beds, stove', price: 58, minNights: 2 },
];

// Each letter is one night from 1 June: f free, x taken.
const plans: Record<string, string> = {
  orchard: 'ffxxffffffxxxffffffffxxfffffff',
  brook: 'xxxxfffxxffffxxxxxfffffffxxxff',
  wagon: 'fffffxxffffffxxxxffxxxffffffxx',
};

const units = pitches.map(({ price, minNights, ...pitch }) => ({
  ...pitch,
  nights: Object.fromEntries(
    [...plans[pitch.id]].map((state, index) => {
      const date = `2027-06-${String(index + 1).padStart(2, '0')}`;
      const weekday = new Date(date).getUTCDay();
      const weekend = weekday === 5 || weekday === 6;
      return [
        date,
        {
          price: weekend ? Math.round(price * 1.25) : price,
          taken: state === 'x',
          minNights: weekend ? 2 : minNights,
          noArrival: weekday === 1 && 'The site office is closed on Mondays',
        },
      ];
    }),
  ),
}));

const formats: Record<string, (amount: number) => string> = {
  GBP: (amount) => `£${amount}`,
  EUR: (amount) => `${amount} €`,
};

function NightAvailabilityDemo() {
  const [value, setValue] = useState<StayChoice>({
    arrival: '2027-06-03',
    departure: '2027-06-05',
    unit: 'wagon',
  });
  const [currency, setCurrency] = useState('GBP');
  return (
    <div className="field-demo">
      <SegmentedControl
        label="Currency"
        value={currency}
        onValueChange={setCurrency}
        items={[
          { value: 'GBP', label: 'Pounds' },
          { value: 'EUR', label: 'Euros' },
        ]}
      />
      <NightAvailability
        label="Pitches in June"
        labels={{ unitHeading: 'Pitch' }}
        units={units}
        from="2027-06-01"
        to="2027-07-01"
        value={value}
        onValueChange={setValue}
        formatPrice={formats[currency]}
        style={{ '--s2g-night-availability-background': 'var(--s2g-surface)' }}
      />
    </div>
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: NightAvailabilityDemo,
  icon: 'M3 5h18v15H3z M3 10h18 M8 2v5 M16 2v5 M7 17l2-4h8l-2 4z',
} satisfies Example;
