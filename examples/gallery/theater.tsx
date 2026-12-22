import { useState } from 'react';
import { SeatMap, Stack, Typography } from '@slop2gether/react';

const stalls = [
  { label: 'A', pounds: 34, taken: [2, 3, 4] },
  { label: 'B', pounds: 34, taken: [1, 2, 6] },
  { label: 'C', pounds: 34, taken: [4, 5] },
  { label: 'D', pounds: 26, taken: [1, 2] },
  { label: 'E', pounds: 26, taken: [3] },
  { label: 'F', pounds: 18, taken: [5, 6] },
].map(({ label, pounds, taken }) => ({
  label,
  price: `£${pounds}`,
  aisleBefore: label === 'D',
  seats: Array.from({ length: 6 }, (_, index) => ({
    id: label + (index + 1),
    label: String(index + 1),
    unavailable: taken.includes(index + 1),
    pounds,
  })),
}));

const seats = stalls.flatMap((row) => row.seats);

export function Theater() {
  const [ids, setIds] = useState<string[]>([]);
  const selected = seats.filter((seat) => ids.includes(seat.id));
  const total = selected.reduce((sum, seat) => sum + seat.pounds, 0);

  return (
    <Stack gap="large" style={{ maxInlineSize: '26rem', marginInline: 'auto', width: '100%' }}>
      <Stack gap="small">
        <Stack direction="row" gap="small">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M1 2h22v3H1zM2 6h9c-1 5-4 8-7 9l3 7H2zM22 6h-9c1 5 4 8 7 9l-3 7h5z" />
          </svg>
          <strong>Lantern Yard Theatre</strong>
        </Stack>
        <Typography as="h3" variant="title">
          The Glass Tide
        </Typography>
        <time dateTime="2027-03-13T19:30">Sat 13 March 2027 · 7:30 pm</time>
      </Stack>
      <SeatMap
        label="Choose seats for The Glass Tide"
        rows={stalls}
        value={ids}
        onValueChange={setIds}
      />
      <Stack
        role="status"
        gap="small"
        style={{
          paddingBlockStart: 'var(--s2g-space-3)',
          borderBlockStart: 'var(--s2g-border-width) solid var(--s2g-border)',
        }}
      >
        <Stack direction="row" justify="space-between">
          <strong>
            {selected.length} {selected.length === 1 ? 'seat' : 'seats'}
          </strong>
          <Typography as="span" variant="heading">
            Total £{total}
          </Typography>
        </Stack>
        {selected.length ? selected.map((seat) => seat.id).join(', ') : 'Choose seats on the plan.'}
      </Stack>
    </Stack>
  );
}
