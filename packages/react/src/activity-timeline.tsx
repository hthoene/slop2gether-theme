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
};

export const ActivityTimeline = forwardRef<HTMLOListElement, ActivityTimelineProps>(
  function ActivityTimeline({ items, className, ...props }, ref) {
    if (!items.length) return null;

    return (
      <ol role="list" {...props} className={classes('s2g-activity-timeline', className)} ref={ref}>
        {items.map(({ id, dateTime, time, event, details }) => (
          <li key={id}>
            <time dateTime={dateTime}>
              <bdi>{time}</bdi>
            </time>
            <div>
              <strong>{event}</strong>
              {details}
            </div>
          </li>
        ))}
      </ol>
    );
  },
);
