'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';

export const activityTimelineTexts = {
  newLabel: 'New',
};

export type ActivityTimelineItem = {
  id: string;
  dateTime: string;
  /** Replaces the formatted date and time. Not used with `groupByDay`. */
  time?: string;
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
  const days: { key: string; label: string; events: ActivityTimelineItem[] }[] = [];
  const repeats = new Map<string, number>();

  for (const item of items) {
    const instant = new Date(item.dateTime);
    const label = date.format(instant);
    const event = { ...item, time: clock.format(instant) };
    const previous = days.at(-1);
    if (previous?.label === label) previous.events.push(event);
    else {
      // Unsorted items can return to a day that already has a group.
      const repeat = repeats.get(label) ?? 0;
      repeats.set(label, repeat + 1);
      days.push({ key: `${label} ${repeat}`, label, events: [event] });
    }
  }

  return days.map(({ key, label, events }) => (
    <li key={key}>
      <Heading dir="auto">{label}</Heading>
      <ol role="list" className="s2g-activity-timeline">
        {renderEvents(events, newLabel)}
      </ol>
    </li>
  ));
}

export const ActivityTimeline = forwardRef<HTMLOListElement, ActivityTimelineProps>(
  function ActivityTimeline(
    { items, groupByDay, headingAs, newLabel, locale: ownLocale, timeZone, className, ...props },
    ref,
  ) {
    const texts = useTexts('ActivityTimeline', activityTimelineTexts, { newLabel });
    const locale = useLocale(ownLocale);
    if (!items.length) return null;
    const instant = new Intl.DateTimeFormat(locale, {
      timeZone,
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    return (
      <ol
        role="list"
        {...props}
        className={classes('s2g-activity-timeline', className)}
        ref={ref}
        data-group-by-day={groupByDay || undefined}
      >
        {groupByDay
          ? renderDays(items, texts.newLabel, headingAs, locale, timeZone)
          : renderEvents(
              items.map((item) => ({
                ...item,
                time: item.time ?? instant.format(new Date(item.dateTime)),
              })),
              texts.newLabel,
            )}
      </ol>
    );
  },
);
