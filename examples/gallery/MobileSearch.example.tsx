import { useRef, useState } from 'react';
import {
  FormField,
  MobileAppBar,
  MobileSearch,
  Stack,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const recordings = [
  ['First ferry horn', 'North quay', '00:13'],
  ['Gulls over the ferry', 'West pier', '00:48'],
  ['Rain on slate', 'Net loft', '01:32'],
  ['Mooring chains', 'Ferry ramp', '00:37'],
  ['Fog bell', 'West pier', '00:24'],
  ['Rain in the rigging', 'North quay', '02:05'],
  ['Ferry engine at idle', 'Lower deck', '01:16'],
  ['Bikes on the ferry ramp', 'East bank', '00:42'],
  ['Tide under the boards', 'West pier', '01:55'],
  ['Last ferry departure', 'East bank', '00:54'],
].map(([label, place, time]) => ({ value: label, label, detail: `${place} · ${time}` }));

function TrackBar({ open }: { open: () => void }) {
  return (
    <MobileAppBar
      heading="Opening track"
      headingAs="h3"
      actions={
        <button
          type="button"
          aria-label="Search recordings"
          aria-haspopup="dialog"
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            open();
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="M15 15l6 6" />
          </svg>
        </button>
      }
    />
  );
}

function Route() {
  return (
    <Stack
      style={{ overflow: 'auto', maxBlockSize: '11rem' }}
      tabIndex={0}
      role="group"
      aria-label="Walking route"
    >
      {['North quay', 'Net loft', 'West pier', 'Ferry ramp', 'Lower deck', 'East bank'].map(
        (stop, index) => (
          <Stack
            key={stop}
            direction="row"
            gap="small"
            style={{
              borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
              paddingBlockStart: 'var(--s2g-space-3)',
            }}
          >
            <Typography variant="caption">Stop {index + 1}</Typography>
            {stop}
          </Stack>
        ),
      )}
    </Stack>
  );
}

function OpeningTrack() {
  const search = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(['Ferry', 'Fog bell', 'Rain']);
  const [track, setTrack] = useState(recordings[0].value);
  const results = recordings.filter(({ label, detail }) =>
    `${label} ${detail}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div
      style={{
        maxInlineSize: '24rem',
        marginInline: 'auto',
        background: 'var(--s2g-page)',
        border: 'var(--s2g-border-width) solid var(--s2g-border)',
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    >
      <TrackBar open={() => search.current?.showModal()} />
      <Stack style={{ padding: 'var(--s2g-space-4)' }}>
        <FormField label="Sound walk title">
          <TextField defaultValue="Across the harbour" />
        </FormField>
        <Typography role="status">
          Starts with <strong>{track}</strong>
        </Typography>
        <Route />
      </Stack>
      <MobileSearch
        ref={search}
        label="Search recordings"
        backLabel="Back to opening track"
        query={query}
        onQueryChange={setQuery}
        recent={recent}
        onSearch={(value) =>
          setRecent((items) =>
            [value, ...items.filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(
              0,
              4,
            ),
          )
        }
        onRemove={(value) => setRecent((items) => items.filter((item) => item !== value))}
        suggestions={['West pier', 'North quay', 'East bank']}
        suggestionsLabel="Search by location"
        results={results}
        onSelect={setTrack}
      />
    </div>
  );
}

export default {
  group: 'Navigation',
  render: OpeningTrack,
  icon: 'M4 3h16v18H4z M14 10a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M13 13l4 4',
} satisfies Example;
