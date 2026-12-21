import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type ActivityTimelineItem = {
  id: string;
  dateTime: string;
  time: string;
  event: ReactNode;
  details?: ReactNode;
  isNew?: boolean;
};

export type ActivityTimelineProps = Omit<ControlProps<'ol'>, 'children'> & {
  items: readonly ActivityTimelineItem[];
  groupByDay?: boolean;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  newLabel?: string;
  locale?: string;
  timeZone?: string;
};

function renderEvents(items: readonly ActivityTimelineItem[], newLabel: string) {
  return items.map(({ id, dateTime, time, event, details, isNew }) => (
    <li key={id}>
      <time dateTime={dateTime}>
        <bdi>{time}</bdi>
      </time>
      <div>
        <strong>
          {event}
          {isNew && (
            <>
              {' '}
              <bdi data-new="">{newLabel}</bdi>
            </>
          )}
        </strong>
        {details}
      </div>
    </li>
  ));
}

function renderDays(
  items: readonly ActivityTimelineItem[],
  newLabel: string,
  Heading: ActivityTimelineProps['headingAs'] = 'h3',
  locale?: string,
  timeZone?: string,
) {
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
      <Heading dir="auto">{label}</Heading>
      <ol role="list" className="s2g-activity-timeline">
        {renderEvents(events, newLabel)}
      </ol>
    </li>
  ));
}

export const ActivityTimeline = forwardRef<HTMLOListElement, ActivityTimelineProps>(
  function ActivityTimeline(
    { items, groupByDay, headingAs, newLabel = 'New', locale, timeZone, className, ...props },
    ref,
  ) {
    if (!items.length) return null;

    return (
      <ol
        role="list"
        {...props}
        className={classes('s2g-activity-timeline', className)}
        ref={ref}
        data-group-by-day={groupByDay || undefined}
      >
        {groupByDay
          ? renderDays(items, newLabel, headingAs, locale, timeZone)
          : renderEvents(items, newLabel)}
      </ol>
    );
  },
);
