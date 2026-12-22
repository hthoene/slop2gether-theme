import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type DayViewEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
};

export type DayViewProps = Omit<ControlProps<'section'>, 'children'> & {
  label: string;
  events: readonly DayViewEvent[];
  startHour?: number;
  endHour?: number;
  onEventClick: (event: DayViewEvent) => void;
};

function minutes(time: string) {
  if (time === '24:00') return 1440;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return NaN;
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

const targetMinutes = 30;

function placeEvents(events: readonly DayViewEvent[], from: number, to: number) {
  let group = { count: 0 };
  const slots = events.flatMap((event) => {
    const start = Math.max(from, minutes(event.start));
    const end = Math.min(to, minutes(event.end));
    if (!(start < end)) return [];
    return [{ event, offset: start - from, duration: end - start, lane: 0, group }];
  });
  slots.sort((a, b) => a.offset - b.offset || b.duration - a.duration);

  const freeAt: number[] = [];
  for (const slot of slots) {
    if (freeAt.every((time) => time <= slot.offset)) {
      group = { count: 0 };
      freeAt.length = 0;
    }
    const available = freeAt.findIndex((time) => time <= slot.offset);
    slot.lane = available < 0 ? freeAt.length : available;
    // Reserve the entire hit target even for consecutive five-minute appointments.
    freeAt[slot.lane] = slot.offset + Math.max(targetMinutes, slot.duration);
    group.count = freeAt.length;
    slot.group = group;
  }
  return slots;
}

function hourLabels(startHour: number, endHour: number) {
  if (
    !Number.isInteger(startHour) ||
    !Number.isInteger(endHour) ||
    startHour < 0 ||
    endHour > 24 ||
    endHour <= startHour
  ) {
    throw new RangeError('DayView requires whole hours with 0 <= startHour < endHour <= 24.');
  }
  return Array.from(
    { length: endHour - startHour + 1 },
    (_, i) => String(startHour + i).padStart(2, '0') + ':00',
  );
}

export const DayView = forwardRef<HTMLElement, DayViewProps>(function DayView(
  { label, events, startHour = 0, endHour = 24, onEventClick, className, ...props },
  ref,
) {
  const hours = hourLabels(startHour, endHour);
  const slots = placeEvents(events, startHour * 60, endHour * 60);
  const lanes = Math.max(1, ...slots.map((slot) => slot.group.count));
  return (
    <section {...props} aria-label={label} ref={ref} className={classes('s2g-day-view', className)}>
      <div aria-hidden="true">
        {hours.map((hour, i) => (
          <span key={hour} style={{ gridRow: 1 + i * 60 }}>
            {hour}
          </span>
        ))}
      </div>
      <div>
        <div style={{ '--s2g-day-view-columns': lanes } as React.CSSProperties}>
          {hours.map((hour, i) => (
            <div key={hour} style={{ gridRow: 1 + i * 60 }} aria-hidden="true" />
          ))}
          {slots.map(({ event, offset, duration, lane, group }) => (
            <button
              type="button"
              key={event.id}
              style={
                {
                  gridRow: `${offset + 1} / span ${Math.max(targetMinutes, duration)}`,
                  '--s2g-day-view-duration': duration,
                  '--s2g-day-view-lanes': group.count,
                  '--s2g-day-view-index': lane,
                } as React.CSSProperties
              }
              onFocus={({ currentTarget }) => {
                if (currentTarget.matches(':focus-visible')) {
                  currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }
              }}
              onClick={() => onEventClick(event)}
            >
              <strong>{event.title}</strong>
              <bdi dir="ltr">{`${event.start}–${event.end}`}</bdi>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
});
