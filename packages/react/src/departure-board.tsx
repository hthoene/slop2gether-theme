import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type BoardDeparture = {
  id: string;
  date: string;
  time: string;
  dateTime: string;
  line: string;
  direction: string;
};

export type DepartureBoardProps = Omit<ControlProps<'ol'>, 'children'> & {
  departures: readonly BoardDeparture[];
  onOpen: (id: string) => void;
};

export const DepartureBoard = forwardRef<HTMLOListElement, DepartureBoardProps>(
  function DepartureBoard({ departures, onOpen, className, ...props }, ref) {
    if (!departures.length) return null;
    return (
      <ol role="list" {...props} ref={ref} className={classes('s2g-departure-board', className)}>
        {departures.map(({ id, date, time, dateTime, line, direction }, index) => (
          <li key={id}>
            {date !== departures[index - 1]?.date && <div aria-hidden="true">{date}</div>}
            <button
              type="button"
              aria-label={`${time}, ${line}, ${direction}, ${date}`}
              onClick={() => onOpen(id)}
            >
              <time dateTime={dateTime}>{time}</time>
              <strong>{line}</strong>
              <span>{direction}</span>
            </button>
          </li>
        ))}
      </ol>
    );
  },
);
