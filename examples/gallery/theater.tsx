import { useState } from 'react';
import {
  Button,
  DataTable,
  ResponsiveGrid,
  SeatMap,
  SegmentedControl,
  Stack,
  Typography,
} from '@slop2gether/react';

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

const groupSizes = ['2', '3', '4', '5', '6'].map((value) => ({ value, label: value }));

function price(selection: typeof seats) {
  return selection.reduce((sum, seat) => sum + seat.pounds, 0);
}

function together(size: number) {
  return stalls.flatMap((row) =>
    row.seats.flatMap((first, start) => {
      const group = row.seats.slice(start, start + size);
      if (group.length !== size) return [];
      if (
        group.some((seat, i) => seat.unavailable || Number(seat.label) !== Number(first.label) + i)
      ) {
        return [];
      }
      return [
        {
          row: row.label,
          range: first.label + '–' + group[size - 1].label,
          ids: group.map((seat) => seat.id),
          total: price(group),
        },
      ];
    }),
  );
}

function SeatGroups({
  selected,
  onSelect,
}: {
  selected: string[];
  onSelect: (ids: string[]) => void;
}) {
  const [size, setSize] = useState('3');
  const groups = together(Number(size));

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <strong>Group size</strong>
        <Typography as="span" variant="caption" role="status">
          {groups.length ? `${groups.length} options` : `No room for ${size} together`}
        </Typography>
      </Stack>
      <SegmentedControl
        label="Group size"
        items={groupSizes}
        value={size}
        onValueChange={setSize}
      />
      {groups.length > 0 && (
        <Typography variant="caption">
          Selecting a group replaces any seats already chosen.
        </Typography>
      )}
      {groups.length ? (
        <DataTable
          key={size}
          compact
          stickyColumnHeaders={size === '2'}
          caption="Seats together"
          style={{
            '--s2g-table-inset': 'clamp(var(--s2g-space-1), 2%, var(--s2g-space-3))',
            '--s2g-table-column-min': '3.5ch',
            '--s2g-table-max-height': 'min(26rem, 65svh)',
          }}
        >
          <thead>
            <tr>
              <th scope="col">Row</th>
              <th scope="col">Seats</th>
              <th scope="col" data-numeric>
                Total
              </th>
              <th scope="col" aria-label="Selection" />
            </tr>
          </thead>
          <tbody>
            {groups.map(({ row, range, total, ids }) => {
              const chosen =
                selected.length === ids.length && ids.every((id) => selected.includes(id));
              const action = chosen ? 'Selected' : 'Select';
              return (
                <tr key={ids.join('-')}>
                  <th scope="row">{row}</th>
                  <td>{range}</td>
                  <td data-numeric>£{total}</td>
                  <td style={{ textAlign: 'end' }}>
                    <Button
                      style={{
                        inlineSize: '5.75em',
                        paddingInline: 'var(--s2g-space-2)',
                        opacity: 1,
                      }}
                      variant={chosen ? 'primary' : 'secondary'}
                      aria-label={`${action} row ${row}, seats ${range}, £${total}`}
                      aria-disabled={chosen}
                      onClick={() => onSelect(ids)}
                    >
                      {action}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      ) : (
        <Typography>Try a smaller group or choose seats across rows on the plan.</Typography>
      )}
    </Stack>
  );
}

export function Theater() {
  const [ids, setIds] = useState<string[]>([]);
  const selected = seats.filter((seat) => ids.includes(seat.id));

  return (
    <Stack gap="large" style={{ maxInlineSize: '54rem', marginInline: 'auto', width: '100%' }}>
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
      <ResponsiveGrid
        style={{ '--s2g-grid-min-width': '19rem', '--s2g-grid-gap': 'var(--s2g-space-6)' }}
      >
        <Stack gap="large">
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
                Total £{price(selected)}
              </Typography>
            </Stack>
            {selected.length
              ? selected.map((seat) => seat.id).join(', ')
              : 'Pick seats on the plan or select a group.'}
          </Stack>
        </Stack>
        <SeatGroups selected={ids} onSelect={setIds} />
      </ResponsiveGrid>
    </Stack>
  );
}
