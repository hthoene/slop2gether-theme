import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type JourneyStop = {
  id: string;
  name: ReactNode;
  dateTime: string;
  time?: string;
};

export type JourneyLeg = {
  id: string;
  service: ReactNode;
  detail?: ReactNode;
  stops: readonly JourneyStop[];
  transferAfter?: ReactNode;
};

export type JourneyTimelineProps = Omit<ControlProps<'ol'>, 'children'> & {
  legs: readonly JourneyLeg[];
};

export const JourneyTimeline = forwardRef<HTMLOListElement, JourneyTimelineProps>(
  function JourneyTimeline({ legs, className, ...props }, ref) {
    if (!legs.length) return null;
    return (
      <ol role="list" {...props} ref={ref} className={classes('s2g-journey-timeline', className)}>
        {legs.map(({ id, service, detail, stops, transferAfter }, index) => (
          <li key={id}>
            <div>
              <strong>{service}</strong>
              {detail != null && <span>{detail}</span>}
            </div>
            <ol role="list">
              {stops.map((stop) => (
                <li key={stop.id}>
                  <time dateTime={stop.dateTime}>{stop.time ?? stop.dateTime}</time>
                  <span>{stop.name}</span>
                </li>
              ))}
            </ol>
            {index < legs.length - 1 && transferAfter != null && <p>{transferAfter}</p>}
          </li>
        ))}
      </ol>
    );
  },
);
