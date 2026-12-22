'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { HourGrid, HourScale, hourRange, type DayViewEvent } from './hour-grid.js';

export type { DayViewEvent } from './hour-grid.js';

export type DayViewProps = Omit<ControlProps<'section'>, 'children'> & {
  label: string;
  events: readonly DayViewEvent[];
  startHour?: number;
  endHour?: number;
  onEventClick: (event: DayViewEvent) => void;
};

export const DayView = forwardRef<HTMLElement, DayViewProps>(function DayView(
  { label, events, startHour = 0, endHour = 24, onEventClick, className, ...props },
  ref,
) {
  const hours = hourRange(startHour, endHour);
  return (
    <section {...props} aria-label={label} ref={ref} className={classes('s2g-day-view', className)}>
      <HourScale hours={hours} />
      <div>
        <HourGrid hours={hours} events={events} onEventClick={onEventClick} />
      </div>
    </section>
  );
});
