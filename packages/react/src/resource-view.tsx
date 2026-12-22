'use client';

import { forwardRef, type CSSProperties, type KeyboardEvent } from 'react';
import { classes, type ControlProps } from './control.js';
import { minutes, placeEvents, revealTime, type DayViewEvent } from './hour-grid.js';
import { useTexts } from './language.js';

export const resourceViewTexts = {
  slotLabel: 'Book',
};

export type ResourceViewColumn = {
  id: string;
  label: string;
  events: readonly DayViewEvent[];
};

export type ResourceViewSlot = Pick<DayViewEvent, 'start' | 'end'>;

export type ResourceViewProps = Omit<ControlProps<'section'>, 'children'> & {
  label: string;
  resources: readonly ResourceViewColumn[];
  startTime?: string;
  endTime?: string;
  slotMinutes?: number;
  slotLabel?: string;
  onSlotClick: (slot: ResourceViewSlot, resource: ResourceViewColumn) => void;
  onEventClick: (event: DayViewEvent, resource: ResourceViewColumn) => void;
};

function clock(value: number) {
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

type Cell = {
  start: number;
  end: number;
  booking?: ReturnType<typeof placeEvents>[number];
};

function columnCells(resource: ResourceViewColumn, from: number, to: number, step: number) {
  const cells: Cell[] = [];
  let cursor = from;
  function fillUntil(limit: number) {
    while (cursor < limit) {
      const next = from + (Math.floor((cursor - from) / step) + 1) * step;
      const end = Math.min(next, limit);
      cells.push({ start: cursor, end });
      cursor = end;
    }
  }

  for (const booking of placeEvents(resource.events, from, to, 0)) {
    const start = from + booking.offset;
    const end = start + booking.duration;
    fillUntil(start);
    cells.push({ start, end, booking });
    cursor = Math.max(cursor, end);
  }
  fillUntil(to);
  return cells;
}

function moveAcross(event: KeyboardEvent<HTMLButtonElement>) {
  const { key, currentTarget } = event;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const forward = (key === 'ArrowRight') === (getComputedStyle(currentTarget).direction === 'ltr');
  const group = currentTarget.closest('[role="group"]')!;
  const adjacent = forward ? group.nextElementSibling : group.previousElementSibling;
  if (!adjacent) return;
  const row = Number(currentTarget.style.gridRowStart);
  const target = Array.from(adjacent.querySelectorAll('button')).find(
    ({ style }) => Number(style.gridRowStart) <= row && Number(style.gridRowEnd) > row,
  );
  if (target) {
    event.preventDefault();
    target.focus();
  }
}

type ColumnProps = Pick<ResourceViewProps, 'onSlotClick' | 'onEventClick' | 'slotLabel'> & {
  resource: ResourceViewColumn;
  cells: Cell[];
  rows: Map<number, number>;
};

function Column({ resource, cells, rows, onEventClick, onSlotClick, slotLabel }: ColumnProps) {
  const lanes = Math.max(1, ...cells.map(({ booking }) => booking?.group.count ?? 1));
  return (
    <div role="group" aria-label={resource.label}>
      <strong>
        <span>{resource.label}</span>
      </strong>
      <div style={{ '--s2g-day-view-columns': lanes } as CSSProperties}>
        {cells.map(({ start, end, booking }) => {
          const event = booking?.event;
          const range = event ?? { start: clock(start), end: clock(end) };
          const time = `${range.start}–${range.end}`;
          return (
            <button
              type="button"
              key={event ? `event-${event.id}` : start}
              data-event-id={event?.id}
              data-slot={event ? undefined : range.start}
              aria-label={`${event?.title ?? slotLabel}, ${time}, ${resource.label}`}
              style={
                {
                  gridRow: `${rows.get(start)} / ${rows.get(end)}`,
                  '--s2g-day-view-lanes': booking?.group.count,
                  '--s2g-day-view-index': booking?.lane,
                } as CSSProperties
              }
              onFocus={revealTime}
              onKeyDown={moveAcross}
              onClick={() => (event ? onEventClick(event, resource) : onSlotClick(range, resource))}
            >
              {event ? (
                <strong>{event.title}</strong>
              ) : (
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M1 6h10M6 1v10" />
                </svg>
              )}
              <bdi dir="ltr">{time}</bdi>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const ResourceView = forwardRef<HTMLElement, ResourceViewProps>(function ResourceView(
  {
    label,
    resources,
    startTime = '00:00',
    endTime = '24:00',
    slotMinutes = 30,
    slotLabel,
    onSlotClick,
    onEventClick,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('ResourceView', resourceViewTexts, { slotLabel });
  const from = minutes(startTime);
  const to = minutes(endTime);
  if (!(from < to) || !Number.isInteger(slotMinutes) || slotMinutes < 1) {
    throw new RangeError('Expected an increasing HH:mm range and a positive whole slot length.');
  }
  const columns = resources.map((resource) => columnCells(resource, from, to, slotMinutes));
  // Expand short intervals for touch across every column, including the time scale.
  const boundaries = new Set([from, to]);
  for (let time = from; time < to; time += slotMinutes) boundaries.add(time);
  for (const cells of columns) {
    for (const cell of cells) {
      boundaries.add(cell.start);
      boundaries.add(cell.end);
    }
  }
  const times = [...boundaries].sort((a, b) => a - b);
  const rows = new Map(times.map((time, index) => [time, index + 1]));

  return (
    <section
      tabIndex={0}
      {...props}
      aria-label={label}
      ref={ref}
      className={classes('s2g-week-view s2g-resource-view', className)}
    >
      <div aria-hidden="true">
        <div>
          {times.map((time) => (
            <span key={time}>{clock(time)}</span>
          ))}
        </div>
      </div>
      {resources.map((resource, index) => (
        <Column
          key={resource.id}
          resource={resource}
          rows={rows}
          cells={columns[index]}
          slotLabel={texts.slotLabel}
          onSlotClick={onSlotClick}
          onEventClick={onEventClick}
        />
      ))}
    </section>
  );
});
