import { forwardRef } from 'react';
import {
  formatWorldClock,
  type ClockPlace,
  type WorldClockOptions,
} from '@slop2gether/theme/components/world-clock.mjs';
import { classes, type ControlProps } from './control.js';

export type { ClockPlace } from '@slop2gether/theme/components/world-clock.mjs';

export type WorldClockProps = Omit<ControlProps<'dl'>, 'children'> &
  WorldClockOptions & {
    label: string;
    value: Date | number;
    places: readonly ClockPlace[];
    formatDayChange?: (days: number) => string;
  };

function dayLabel(days: number) {
  if (days === 1) return 'Next day';
  if (days === -1) return 'Previous day';
  return days > 0 ? `+${days} days` : `${days} days`;
}

export const WorldClock = forwardRef<HTMLDListElement, WorldClockProps>(function WorldClock(
  {
    label,
    value,
    places,
    referenceTimeZone,
    locale = 'en-GB',
    formatDayChange = dayLabel,
    className,
    ...props
  },
  ref,
) {
  if (!places.length) return null;
  const rows = formatWorldClock(value, places, { locale, referenceTimeZone });
  const instant = new Date(value).toISOString();
  return (
    <dl {...props} aria-label={label} ref={ref} className={classes('s2g-world-clock', className)}>
      {rows.map(({ name, timeZone, time, date, offset, dayChange }) => (
        <div key={JSON.stringify([name, timeZone])}>
          <dt>
            <bdi>{name}</bdi>
            <small>
              <bdi>{offset}</bdi>
              {dayChange !== 0 && <strong> · {formatDayChange(dayChange)}</strong>}
            </small>
          </dt>
          <dd lang={locale}>
            <time dateTime={instant}>{time}</time>
            <small>{date}</small>
          </dd>
        </div>
      ))}
    </dl>
  );
});
