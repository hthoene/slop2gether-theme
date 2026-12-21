import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type ActivityTimelineItem = {
  id: string;
  dateTime: string;
  time: string;
  event: string;
  details?: ReactNode;
};

export type ActivityTimelineProps = Omit<ControlProps<'ol'>, 'children'> & {
  items: readonly ActivityTimelineItem[];
  groupByDay?: boolean;
  locale?: string;
  timeZone?: string;
};

function renderEvent({ id, dateTime, time, event, details }: ActivityTimelineItem) {
  return (
    <li key={id}>
      <time dateTime={dateTime}>
        <bdi>{time}</bdi>
      </time>
      <div>
        <strong>{event}</strong>
        {details}
      </div>
    </li>
  );
}

function renderDays(items: readonly ActivityTimelineItem[], locale?: string, timeZone?: string) {
  const date = new Intl.DateTimeFormat(locale, { timeZone, dateStyle: 'long' });
  const clock = new Intl.DateTimeFormat(locale, { timeZone, timeStyle: 'short' });
  const days: { label: string; events: ActivityTimelineItem[] }[] = [];

  for (const item of items) {
    const instant = new Date(item.dateTime);
    const label = date.format(instant);
    const event = { ...item, time: clock.format(instant) };
    const previous = days.at(-1);
    if (previous?.label === label) previous.events.push(event);
    else days.push({ label, events: [event] });
  }

  return days.map(({ label, events }) => (
    <li key={label}>
      <h3 dir="auto">{label}</h3>
      <ol role="list" className="s2g-activity-timeline">
        {events.map(renderEvent)}
      </ol>
    </li>
  ));
}

export const ActivityTimeline = forwardRef<HTMLOListElement, ActivityTimelineProps>(
  function ActivityTimeline({ items, groupByDay, locale, timeZone, className, ...props }, ref) {
    if (!items.length) return null;

    return (
      <ol
        role="list"
        {...props}
        className={classes('s2g-activity-timeline', className)}
        ref={ref}
        data-group-by-day={groupByDay || undefined}
      >
        {groupByDay ? renderDays(items, locale, timeZone) : items.map(renderEvent)}
      </ol>
    );
  },
);
