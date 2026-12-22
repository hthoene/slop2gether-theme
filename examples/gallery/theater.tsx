import { useRef, useState } from 'react';
import {
  Button,
  DataTable,
  ResponsiveGrid,
  SeatMap,
  SegmentedControl,
  Stack,
  Typography,
} from '@slop2gether/react';
import { performances, price, showtimes } from './lantern-yard';

type Show = ReturnType<typeof showtimes>[number];

const groupSizes = ['2', '3', '4', '5', '6'].map((value) => ({ value, label: value }));

function SeatGroups({
  groups,
  size,
  selected,
  onSelect,
}: {
  groups: Show['groups'];
  size: string;
  selected: string[];
  onSelect: (ids: string[]) => void;
}) {
  return (
    <Stack>
      <strong role="status">
        {groups.length
          ? `${groups.length} ${groups.length === 1 ? 'option' : 'options'} for ${size} together`
          : `No room for ${size} together`}
      </strong>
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

function Showtimes({
  shows,
  size,
  current,
  onOpen,
}: {
  shows: Show[];
  size: string;
  current: string;
  onOpen: (show: Show) => void;
}) {
  return (
    <DataTable
      compact
      caption={`Lowest total for ${size} seats together`}
      style={{
        '--s2g-table-inset': 'clamp(var(--s2g-space-1), 2%, var(--s2g-space-3))',
        '--s2g-table-column-min': '4ch',
      }}
    >
      <thead>
        <tr>
          <th scope="col">March 2027</th>
          <th scope="col" data-numeric>
            Total
          </th>
          <th scope="col" style={{ textAlign: 'center', width: 'clamp(4.5rem, 16%, 7.25rem)' }}>
            Plan
          </th>
        </tr>
      </thead>
      <tbody>
        {shows.map((show) => (
          <tr key={show.dateTime}>
            <th scope="row">
              <time dateTime={show.dateTime} style={{ overflowWrap: 'normal' }}>
                <span style={{ display: 'inline-block', width: '7ch', whiteSpace: 'nowrap' }}>
                  {show.day}
                </span>{' '}
                {show.time}
              </time>
            </th>
            <td data-numeric style={{ whiteSpace: 'normal', overflowWrap: 'normal' }}>
              {show.soldOut
                ? 'Sold out'
                : show.lowest === null
                  ? `No ${size} together`
                  : `£${show.lowest}`}
            </td>
            <td>
              {!show.soldOut && (
                <Button
                  style={{
                    inlineSize: '100%',
                    paddingInline: 'var(--s2g-space-1)',
                    whiteSpace: 'nowrap',
                  }}
                  variant={show.dateTime === current ? 'primary' : 'secondary'}
                  aria-current={show.dateTime === current || undefined}
                  aria-label={`View seating plan for ${show.day} March at ${show.time}`}
                  onClick={() => onOpen(show)}
                >
                  View
                </Button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

export function Theater() {
  const [size, setSize] = useState('3');
  const [current, setCurrent] = useState(performances[2].dateTime);
  const [choices, setChoices] = useState<Record<string, string[]>>({});
  const plan = useRef<HTMLElement>(null);
  const sizes = useRef<HTMLDivElement>(null);
  const shows = showtimes(Number(size));
  const show = shows.find((item) => item.dateTime === current)!;
  const ids = choices[current] ?? [];
  const selected = show.seats.filter((seat) => ids.includes(seat.id));

  function setIds(next: string[]) {
    setChoices((previous) => ({ ...previous, [current]: next }));
  }

  function openPlan(next: Show) {
    setCurrent(next.dateTime);
    requestAnimationFrame(() => {
      plan.current?.focus({ preventScroll: true });
      plan.current?.scrollIntoView({ block: 'start' });
    });
  }

  return (
    <Stack gap="large" style={{ maxInlineSize: '54rem', marginInline: 'auto', width: '100%' }}>
      <Stack direction="row" justify="space-between" align="start">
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
        </Stack>
        <Stack gap="small" style={{ inlineSize: '16rem' }}>
          <strong>Group size</strong>
          <SegmentedControl
            ref={sizes}
            style={{ scrollMarginBlockStart: 'var(--s2g-space-8)' }}
            label="Group size"
            items={groupSizes}
            value={size}
            onValueChange={setSize}
          />
        </Stack>
      </Stack>
      <Showtimes shows={shows} current={current} size={size} onOpen={openPlan} />
      <Stack direction="row" justify="space-between">
        <Typography
          as="h4"
          variant="heading"
          ref={plan}
          tabIndex={-1}
          style={{ scrollMarginBlockStart: 'var(--s2g-space-5)' }}
        >
          <time dateTime={current}>
            {show.day} March · {show.time}
          </time>
        </Typography>
        <Button
          onClick={() => {
            sizes.current
              ?.querySelector<HTMLInputElement>('input:checked')
              ?.focus({ preventScroll: true });
            sizes.current?.scrollIntoView({ block: 'start' });
          }}
        >
          Showtimes
        </Button>
      </Stack>
      <ResponsiveGrid
        style={{ '--s2g-grid-min-width': '19rem', '--s2g-grid-gap': 'var(--s2g-space-6)' }}
      >
        <Stack gap="large">
          <SeatMap
            key={current}
            label={`Choose seats for The Glass Tide, ${show.day} March at ${show.time}`}
            rows={show.stalls}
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
        <SeatGroups
          key={current}
          size={size}
          groups={show.groups}
          selected={ids}
          onSelect={setIds}
        />
      </ResponsiveGrid>
    </Stack>
  );
}
