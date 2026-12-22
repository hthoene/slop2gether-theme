'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const journeyTimelineTexts = {
  scheduledLabel: 'Scheduled',
};

export type JourneyStop = {
  id: string;
  name: ReactNode;
  dateTime: string;
  time?: string;
  scheduled?: { time: string; dateTime: string };
};

export type JourneyLeg = {
  id: string;
  service: ReactNode;
  detail?: ReactNode;
  cancelledLabel?: string;
  stops: readonly JourneyStop[];
  transferAfter?: ReactNode;
};

export type JourneyTimelineProps = Omit<ControlProps<'ol'>, 'children'> & {
  scheduledLabel?: string;
  legs: readonly JourneyLeg[];
};

export const JourneyTimeline = forwardRef<HTMLOListElement, JourneyTimelineProps>(
  function JourneyTimeline({ legs, scheduledLabel, className, ...props }, ref) {
    const texts = useTexts('JourneyTimeline', journeyTimelineTexts, { scheduledLabel });
    if (!legs.length) return null;
    return (
      <ol role="list" {...props} ref={ref} className={classes('s2g-journey-timeline', className)}>
        {legs.map(({ id, service, detail, cancelledLabel, stops, transferAfter }, index) => (
          <li key={id}>
            <div>
              <strong>{service}</strong>
              {cancelledLabel ? (
                <strong data-cancelled="">{cancelledLabel}</strong>
              ) : (
                detail != null && <span>{detail}</span>
              )}
            </div>
            <ol role="list">
              {stops.map((stop) => (
                <li key={stop.id}>
                  <div>
                    <time dateTime={stop.dateTime}>{stop.time ?? stop.dateTime}</time>
                    {!cancelledLabel && stop.scheduled && (
                      <s>
                        <time
                          dateTime={stop.scheduled.dateTime}
                          aria-label={`${texts.scheduledLabel} ${stop.scheduled.time}`}
                        >
                          {stop.scheduled.time}
                        </time>
                      </s>
                    )}
                  </div>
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
