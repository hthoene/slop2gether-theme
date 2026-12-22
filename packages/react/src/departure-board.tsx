'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const departureBoardTexts = {
  scheduledLabel: 'Scheduled',
};

export type BoardDeparture = {
  id: string;
  date: string;
  time: string;
  dateTime: string;
  scheduled?: { time: string; dateTime: string };
  cancelledLabel?: string;
  line: string;
  direction: string;
};

export type DepartureBoardProps = Omit<ControlProps<'ol'>, 'children'> & {
  departures: readonly BoardDeparture[];
  scheduledLabel?: string;
  onOpen: (id: string) => void;
};

export const DepartureBoard = forwardRef<HTMLOListElement, DepartureBoardProps>(
  function DepartureBoard({ departures, onOpen, scheduledLabel, className, ...props }, ref) {
    const texts = useTexts('DepartureBoard', departureBoardTexts, { scheduledLabel });
    if (!departures.length) return null;
    return (
      <ol role="list" {...props} ref={ref} className={classes('s2g-departure-board', className)}>
        {departures.map(
          ({ id, date, time, dateTime, line, direction, scheduled, cancelledLabel }, index) => {
            const status =
              cancelledLabel || (scheduled && `${texts.scheduledLabel} ${scheduled.time}`);
            return (
              <li key={id}>
                {date !== departures[index - 1]?.date && <div aria-hidden="true">{date}</div>}
                <button
                  type="button"
                  aria-label={[time, line, direction, date, status].filter(Boolean).join(', ')}
                  onClick={() => onOpen(id)}
                >
                  <time dateTime={dateTime}>{time}</time>
                  <strong>{line}</strong>
                  <span>{direction}</span>
                  {cancelledLabel ? (
                    <strong data-cancelled="">{cancelledLabel}</strong>
                  ) : (
                    scheduled && (
                      <span>
                        {texts.scheduledLabel}{' '}
                        <time dateTime={scheduled.dateTime}>{scheduled.time}</time>
                      </span>
                    )
                  )}
                </button>
              </li>
            );
          },
        )}
      </ol>
    );
  },
);
