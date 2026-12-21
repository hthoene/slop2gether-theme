import { forwardRef, type ReactNode } from 'react';
import { classes } from './control.js';
import { Section, type SectionProps } from './section.js';

export type EventScheduleItem = {
  id: string;
  start: string;
  startLabel?: string;
  end?: string;
  endLabel?: string;
  venue: ReactNode;
  title: ReactNode;
  details?: ReactNode;
};

export type EventScheduleDay = {
  date: string;
  label: string;
  events: readonly EventScheduleItem[];
};

const dayHeadings = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h6' } as const;

export type EventScheduleProps = Omit<SectionProps, 'children' | 'headingAs'> & {
  headingAs?: keyof typeof dayHeadings;
  days: readonly EventScheduleDay[];
};

function renderEvent({
  id,
  start,
  startLabel,
  end,
  endLabel,
  venue,
  title,
  details,
}: EventScheduleItem) {
  return (
    <li key={id}>
      <div className="s2g-event-meta">
        <bdi>
          <time dateTime={start}>{startLabel ?? start}</time>
          {end && (
            <>
              {' – '}
              <time dateTime={end}>{endLabel ?? end}</time>
            </>
          )}
        </bdi>
        <span>{venue}</span>
      </div>
      <div>
        <strong>{title}</strong>
        {details != null && <div>{details}</div>}
      </div>
    </li>
  );
}

export const EventSchedule = forwardRef<HTMLElement, EventScheduleProps>(function EventSchedule(
  { days, headingAs = 'h2', className, ...props },
  ref,
) {
  const scheduled = days.filter((day) => day.events.length);
  if (!scheduled.length) return null;
  const DayHeading = dayHeadings[headingAs];

  return (
    <Section
      {...props}
      headingAs={headingAs}
      ref={ref}
      className={classes('s2g-event-schedule', className)}
    >
      {scheduled.map(({ date, label, events }) => (
        <div key={date}>
          <DayHeading>
            <time dateTime={date}>{label}</time>
          </DayHeading>
          <ol role="list">{events.map(renderEvent)}</ol>
        </div>
      ))}
    </Section>
  );
});
