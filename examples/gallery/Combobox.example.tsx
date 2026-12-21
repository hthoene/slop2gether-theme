import { useCallback, useRef, useState } from 'react';
import { Combobox, FormField, Switch } from '@slop2gether/react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import type { Example } from './gallery';

const destinations = [
  { value: 'AMS', label: 'Amsterdam Schiphol', group: 'Western Europe' },
  { value: 'BER', label: 'Berlin Brandenburg', group: 'Central Europe' },
  { value: 'CPH', label: 'Copenhagen Kastrup', group: 'Northern Europe' },
  { value: 'DUB', label: 'Dublin', group: 'Northern Europe' },
  { value: 'EDI', label: 'Edinburgh', group: 'Northern Europe' },
  { value: 'LIS', label: 'Lisbon Humberto Delgado', group: 'Southern Europe' },
  { value: 'LCY', label: 'London City', group: 'Northern Europe' },
  {
    value: 'LGW',
    label: 'London Gatwick',
    description: 'South Terminal · LGW',
    group: 'Northern Europe',
    disabled: true,
    disabledReason: 'No flights on this date',
  },
  { value: 'LHR', label: 'London Heathrow', group: 'Northern Europe' },
  { value: 'AGP', label: 'Málaga–Costa del Sol', group: 'Southern Europe' },
  { value: 'MAD', label: 'Madrid–Barajas', group: 'Southern Europe' },
  {
    value: 'JFK',
    label: 'New York John F. Kennedy International',
    keywords: 'NYC',
    group: 'North America',
  },
  { value: 'LGA', label: 'New York LaGuardia', keywords: 'NYC', group: 'North America' },
  { value: 'CDG', label: 'Paris Charles de Gaulle', group: 'Western Europe' },
  { value: 'ORY', label: 'Paris Orly', group: 'Western Europe' },
  { value: 'PDX', label: 'Portland', description: 'Oregon · PDX', group: 'North America' },
  { value: 'PWM', label: 'Portland', description: 'Maine · PWM', group: 'North America' },
  { value: 'SFO', label: 'San Francisco International', group: 'North America' },
  { value: 'VIE', label: 'Vienna International', group: 'Central Europe' },
];

function formatAirports(total: number, available: number) {
  return `${total} ${total === 1 ? 'airport' : 'airports'} found · ${available} available`;
}

function ComboboxDemo() {
  const [locked, setLocked] = useState(false);
  const [departure, setDeparture] = useState('PDX');
  const [destination, setDestination] = useState('');
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [lastQuery, setLastQuery] = useState('');
  const failedOnce = useRef(false);
  const loadAirports = useCallback(
    async (query: string, signal: AbortSignal) => {
      setLastQuery(query);
      const term = query.toLowerCase();
      // Let shorter searches finish later to exercise out-of-order responses.
      await new Promise((resolve) => setTimeout(resolve, term.length === 2 ? 1200 : 550));
      if (term === 'error' || (term === 'paris' && !failedOnce.current && !signal.aborted)) {
        if (term === 'paris') failedOnce.current = true;
        throw new Error('Airport search unavailable');
      }
      const matcher = createHighlightMatcher(query, { ignoreAccents });
      return destinations.filter(
        ({ label, value }) => matcher.test(label) || value.toLowerCase().includes(term),
      );
    },
    [ignoreAccents],
  );

  return (
    <div className="field-demo">
      <div className="row">
        <label className="row">
          Lock airports
          <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
        </label>
        <label className="row">
          Ignore accents
          <Switch
            checked={ignoreAccents}
            onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
          />
        </label>
      </div>
      <FormField
        label="Departure airport"
        hint={
          locked
            ? 'Airports are locked. You can still focus each field and copy its value.'
            : 'Try “London flights” or ignore accents for “Malaga”. ↓ skips unavailable airports. Enter selects.'
        }
      >
        <Combobox
          aria-disabled={locked}
          options={destinations}
          searchMode="words"
          ignoreAccents={ignoreAccents}
          name="departure"
          value={departure}
          onValueChange={setDeparture}
          clearLabel="Clear departure airport"
          placeholder="Search by city or airport"
          formatResults={formatAirports}
          listLabel="Departure airports"
        />
      </FormField>
      <p role="status">Departure code: {departure || 'None selected'}</p>
      {!locked && (
        <p>
          Try “London” in either field to see why Gatwick is unavailable. Destination searches start
          after a 300 ms pause. Try “Paris” for a one-time failure, then press Enter or tap Retry.
          Try “zzz” for no matches.
        </p>
      )}
      <p>Last airport request: {lastQuery || 'None'}</p>
      <FormField label="Destination airport">
        <Combobox
          aria-disabled={locked}
          options={destinations.slice(0, 3)}
          ignoreAccents={ignoreAccents}
          loadOptions={loadAirports}
          minQueryLength={2}
          debounceMs={300}
          loadingMessage="Searching airports…"
          errorMessage="Airport search failed."
          value={destination}
          onValueChange={setDestination}
          clearLabel="Clear destination airport"
          placeholder="Search by city or airport code"
          formatResults={formatAirports}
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
