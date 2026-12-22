'use client';

import { forwardRef } from 'react';
import {
  formatWorldClock,
  type ClockPlace,
  type WorldClockOptions,
} from '@slop2gether/theme/components/world-clock.mjs';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';

export const worldClockTexts = {
  formatDayChange: (days: number) => {
    if (days === 1) return 'Next day';
    if (days === -1) return 'Previous day';
    return days > 0 ? `+${days} days` : `${days} days`;
  },
};

export type { ClockPlace } from '@slop2gether/theme/components/world-clock.mjs';

export type WorldClockProps = Omit<ControlProps<'dl'>, 'children'> &
  WorldClockOptions & {
    label: string;
    value: Date | number;
    places: readonly ClockPlace[];
    formatDayChange?: (days: number) => string;
  };

export const WorldClock = forwardRef<HTMLDListElement, WorldClockProps>(function WorldClock(
  {
    label,
    value,
    places,
    durationMinutes,
    referenceTimeZone,
    locale: ownLocale,
    formatDayChange,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('WorldClock', worldClockTexts, { formatDayChange });
  const locale = useLocale(ownLocale) ?? 'en-GB';
  if (!places.length) return null;
  const rows = formatWorldClock(value, places, { locale, referenceTimeZone, durationMinutes });
  const instant = new Date(value).toISOString();
  return (
    <dl {...props} aria-label={label} ref={ref} className={classes('s2g-world-clock', className)}>
      {rows.map(({ name, timeZone, time, date, offset, dayChange, end }) => (
        <div key={JSON.stringify([name, timeZone])}>
          <dt>
            <bdi>{name}</bdi>
            <small>
              <bdi dir="ltr">
                {offset}
                {end && end.offset !== offset && <strong>{` → ${end.offset}`}</strong>}
              </bdi>
              {dayChange !== 0 && <strong> · {texts.formatDayChange(dayChange)}</strong>}
            </small>
          </dt>
          <dd lang={locale}>
            {end ? (
              <bdi dir="ltr">
                <time dateTime={instant}>{time}</time> →{' '}
                <time dateTime={end.dateTime}>{end.time}</time>
              </bdi>
            ) : (
              <time dateTime={instant}>{time}</time>
            )}
            <small>
              {date}
              {end && end.dayChange !== dayChange && <strong>→ {end.date}</strong>}
            </small>
          </dd>
        </div>
      ))}
    </dl>
  );
});
