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

async function searchAirports(query: string) {
  const term = query.toLowerCase();
  // Let shorter searches finish later to exercise out-of-order responses.
  await new Promise((resolve) => setTimeout(resolve, term.length === 1 ? 1200 : 550));
  if (term === 'error') throw new Error('Airport search unavailable');
  return destinations.filter(
    ({ label, value }) => label.toLowerCase().includes(term) || value.toLowerCase().includes(term),
  );
}

function ComboboxDemo() {
  const [departure, setDeparture] = useState('BER');
  const [destination, setDestination] = useState('');
  return (
    <div className="field-demo">
      <FormField
        label="Departure airport"
        hint="Use ↑ and ↓, then Enter to choose or Escape to cancel."
      >
        <Combobox
          options={destinations}
          value={departure}
          onValueChange={setDeparture}
          listLabel="Departure airports"
        />
      </FormField>
      <p>
        Try “London” or “JFK” for suggestions, “zzz” for no matches or “error” for a failed search.
      </p>
      <FormField label="Destination airport">
        <Combobox
          options={destinations.slice(0, 3)}
          loadOptions={searchAirports}
          loadingMessage="Searching airports…"
          errorMessage="Airport search failed. Try another city or code."
          value={destination}
          onValueChange={setDestination}
          placeholder="Search by city or airport code"
          listLabel="Destination airports"
        />
      </FormField>
      <p role="status">Destination code: {destination || 'None selected'}</p>
    </div>
  );
}

export default {
  group: 'Fields',
  render: ComboboxDemo,
  icon: 'M3 4h18v10H3z M7 8v2 M13 8l2 2 2-2 M5 18h14 M5 22h8',
} satisfies Example;
