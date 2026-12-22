'use client';

import { forwardRef, useState, type KeyboardEvent } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const seatMapTexts = {
  stage: 'Stage',
  available: 'Available',
  selected: 'Selected',
  unavailable: 'Taken',
  wheelchair: 'Wheelchair space',
  companion: 'Companion seat',
};

export type SeatMapRow = {
  label: string;
  price: string;
  aisleBefore?: boolean;
  seats: readonly {
    id: string;
    label: string;
    unavailable?: boolean;
    kind?: 'wheelchair' | 'companion';
  }[];
};

export type SeatMapProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  stage?: string;
  rows: readonly SeatMapRow[];
  value: readonly string[];
  onValueChange: (ids: string[]) => void;
  labels?: Partial<Omit<typeof seatMapTexts, 'stage'>>;
};

const markers = { wheelchair: 'W', companion: 'C' };

function move(event: KeyboardEvent<HTMLButtonElement>, row: number, column: number) {
  const button = event.currentTarget;
  const grid = button.closest('[role="grid"]');
  if (!grid || event.altKey || event.metaKey) return;
  const rows = grid.querySelectorAll('[role="row"]');
  const rtl = getComputedStyle(button).direction === 'rtl';
  switch (event.key) {
    case 'ArrowLeft':
      column += rtl ? 1 : -1;
      break;
    case 'ArrowRight':
      column += rtl ? -1 : 1;
      break;
    case 'ArrowUp':
      row--;
      break;
    case 'ArrowDown':
      row++;
      break;
    case 'Home':
      if (event.ctrlKey) row = 0;
      column = 0;
      break;
    case 'End':
      if (event.ctrlKey) row = rows.length - 1;
      column = rows[row].querySelectorAll('button').length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  const buttons = rows[row]?.querySelectorAll('button');
  if (buttons) buttons[Math.min(column, buttons.length - 1)]?.focus();
}

function Legend({ labels, seats }: { labels: typeof seatMapTexts; seats: SeatMapRow['seats'] }) {
  return (
    <div data-legend="">
      <span>
        <i />
        {labels.available}
      </span>
      <span>
        <i data-selected="" />
        {labels.selected}
      </span>
      <span>
        <i data-unavailable="" />
        {labels.unavailable}
      </span>
      {(['wheelchair', 'companion'] as const).map((kind) =>
        seats.some((seat) => seat.kind === kind) ? (
          <span key={kind}>
            <strong>{markers[kind]}</strong>
            {labels[kind]}
          </span>
        ) : null,
      )}
    </div>
  );
}

export const SeatMap = forwardRef<HTMLDivElement, SeatMapProps>(function SeatMap(
  { label, stage, rows, value, onValueChange, labels, className, ...props },
  ref,
) {
  const texts = useTexts('SeatMap', seatMapTexts, { ...labels, stage });
  const [active, setActive] = useState<string>();
  const populated = rows.filter((row) => row.seats.length);
  const seats = populated.flatMap((row) => row.seats);
  if (!seats.length) return null;
  const current = seats.find((seat) => seat.id === active) ?? seats[0];
  const available = new Set(seats.filter((seat) => !seat.unavailable).map((seat) => seat.id));
  const selected = new Set(value.filter((id) => available.has(id)));

  function toggle(id: string) {
    const ids = [...selected];
    onValueChange(selected.has(id) ? ids.filter((item) => item !== id) : [...ids, id]);
  }

  return (
    <div {...props} ref={ref} className={classes('s2g-seat-map', className)}>
      <div data-stage="">{texts.stage}</div>
      <div role="grid" aria-label={label}>
        {populated.map((row, y) => (
          <div role="row" key={row.label} data-aisle={row.aisleBefore || undefined}>
            <strong role="rowheader">{row.label}</strong>
            {row.seats.map((seat, x) => (
              <div role="gridcell" key={seat.id}>
                <button
                  type="button"
                  aria-label={[row.label, seat.label, seat.kind && texts[seat.kind], row.price]
                    .filter(Boolean)
                    .join(', ')}
                  aria-disabled={seat.unavailable}
                  aria-pressed={selected.has(seat.id)}
                  tabIndex={seat === current ? 0 : -1}
                  onFocus={() => setActive(seat.id)}
                  onKeyDown={(event) => move(event, y, x)}
                  onClick={() => !seat.unavailable && toggle(seat.id)}
                >
                  <span>
                    {seat.kind && <small aria-hidden="true">{markers[seat.kind]}</small>}
                    {seat.label}
                  </span>
                </button>
              </div>
            ))}
            <span role="gridcell">{row.price}</span>
          </div>
        ))}
      </div>
      <Legend labels={texts} seats={seats} />
    </div>
  );
});
