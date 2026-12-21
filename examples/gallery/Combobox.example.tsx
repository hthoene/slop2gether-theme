import { useState } from 'react';
import { Combobox, FormField } from '@slop2gether/react';
import type { Example } from './gallery';

const destinations = [
  { value: 'AMS', label: 'Amsterdam Schiphol' },
  { value: 'BER', label: 'Berlin Brandenburg' },
  { value: 'CPH', label: 'Copenhagen Kastrup' },
  { value: 'DUB', label: 'Dublin' },
  { value: 'EDI', label: 'Edinburgh' },
  { value: 'LIS', label: 'Lisbon Humberto Delgado' },
  { value: 'LCY', label: 'London City' },
  { value: 'LGW', label: 'London Gatwick' },
  { value: 'LHR', label: 'London Heathrow' },
  { value: 'MAD', label: 'Madrid–Barajas' },
  { value: 'JFK', label: 'New York John F. Kennedy International' },
  { value: 'LGA', label: 'New York LaGuardia' },
  { value: 'CDG', label: 'Paris Charles de Gaulle' },
  { value: 'ORY', label: 'Paris Orly' },
  { value: 'SFO', label: 'San Francisco International' },
  { value: 'VIE', label: 'Vienna International' },
];

function ComboboxDemo() {
  const [destination, setDestination] = useState('');
  return (
    <div>
      <FormField
        label="Destination airport"
        hint="Try London or New York. Use ↑ and ↓, then Enter to choose or Escape to cancel."
      >
        <Combobox
          options={destinations}
          value={destination}
          onValueChange={setDestination}
          placeholder="Search airports"
          listLabel="Destination airports"
        />
      </FormField>
      <p role="status">Airport code: {destination || 'None selected'}</p>
    </div>
  );
}

export default {
  group: 'Fields',
  render: ComboboxDemo,
  icon: 'M3 4h18v10H3z M7 8v2 M13 8l2 2 2-2 M5 18h14 M5 22h8',
} satisfies Example;
