'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { HourGrid, HourScale, hourRange, type DayViewEvent } from './hour-grid.js';

export type WeekViewDay = {
  id: string;
  label: string;
  events: readonly DayViewEvent[];
};

export type WeekViewProps = Omit<ControlProps<'section'>, 'children'> & {
  label: string;
  days: readonly WeekViewDay[];
  startHour?: number;
  endHour?: number;
  onEventClick: (event: DayViewEvent, day: WeekViewDay) => void;
};

export const WeekView = forwardRef<HTMLElement, WeekViewProps>(function WeekView(
  { label, days, startHour = 0, endHour = 24, onEventClick, className, ...props },
  ref,
) {
  const hours = hourRange(startHour, endHour);
  return (
    <section
      tabIndex={0}
      {...props}
      aria-label={label}
      ref={ref}
      className={classes('s2g-week-view', className)}
    >
      <div aria-hidden="true">
        <HourScale hours={hours} />
      </div>
      {days.map((day) => (
        <div key={day.id} role="group" aria-label={day.label}>
          <strong>
            <span>{day.label}</span>
          </strong>
          <HourGrid
            hours={hours}
            events={day.events}
            onEventClick={(event) => onEventClick(event, day)}
          />
        </div>
      ))}
    </section>
  );
});
