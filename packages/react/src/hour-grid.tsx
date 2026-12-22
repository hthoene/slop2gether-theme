'use client';

export type DayViewEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
};

export function minutes(time: string) {
  if (time === '24:00') return 1440;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return NaN;
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

const targetMinutes = 30;

export function placeEvents(
  events: readonly DayViewEvent[],
  from: number,
  to: number,
  minimum = targetMinutes,
) {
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
    freeAt[slot.lane] = slot.offset + Math.max(minimum, slot.duration);
    group.count = freeAt.length;
    slot.group = group;
  }
  return slots;
}

export function hourRange(startHour: number, endHour: number) {
  if (
    !Number.isInteger(startHour) ||
    !Number.isInteger(endHour) ||
    startHour < 0 ||
    endHour > 24 ||
    endHour <= startHour
  ) {
    throw new RangeError('Expected whole hours with 0 <= startHour < endHour <= 24.');
  }
  return Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);
}

export function HourScale({ hours }: { hours: number[] }) {
  return (
    <div aria-hidden="true">
      {hours.map((hour, i) => (
        <span key={hour} style={{ gridRow: 1 + i * 60 }}>
          {String(hour).padStart(2, '0')}:00
        </span>
      ))}
    </div>
  );
}

type HourGridProps = {
  hours: number[];
  events: readonly DayViewEvent[];
  onEventClick: (event: DayViewEvent) => void;
};

export function revealTime({ currentTarget }: React.FocusEvent<HTMLButtonElement>) {
  if (currentTarget.matches(':focus-visible')) {
    currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}

export function HourGrid({ hours, events, onEventClick }: HourGridProps) {
  const slots = placeEvents(events, hours[0] * 60, hours[hours.length - 1] * 60);
  const lanes = Math.max(1, ...slots.map((slot) => slot.group.count));

  return (
    <div style={{ '--s2g-day-view-columns': lanes } as React.CSSProperties}>
      {hours.map((hour, i) => (
        <div key={hour} style={{ gridRow: 1 + i * 60 }} aria-hidden="true" />
      ))}
      {slots.map(({ event, offset, duration, lane, group }) => (
        <button
          type="button"
          key={event.id}
          data-event-id={event.id}
          style={
            {
              gridRow: `${offset + 1} / span ${Math.max(targetMinutes, duration)}`,
              '--s2g-day-view-duration': duration,
              '--s2g-day-view-lanes': group.count,
              '--s2g-day-view-index': lane,
            } as React.CSSProperties
          }
          onFocus={revealTime}
          onClick={() => onEventClick(event)}
        >
          <strong>{event.title}</strong>
          <bdi dir="ltr">{`${event.start}–${event.end}`}</bdi>
        </button>
      ))}
    </div>
  );
}
