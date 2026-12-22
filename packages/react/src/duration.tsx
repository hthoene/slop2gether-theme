'use client';

import { forwardRef } from 'react';
import { formatDuration, type DurationOptions } from '@slop2gether/theme/components/duration.mjs';
import { classes, type ControlProps } from './control.js';
import { useLocale } from './language.js';

export type DurationProps = Omit<ControlProps<'time'>, 'children' | 'dateTime'> &
  DurationOptions & {
    seconds: number;
  };

export const Duration = forwardRef<HTMLTimeElement, DurationProps>(function Duration(
  { seconds, locale: ownLocale, unitDisplay, className, ...props },
  ref,
) {
  const locale = useLocale(ownLocale);
  const { dateTime, label, spokenLabel } = formatDuration(seconds, { locale, unitDisplay });

  return (
    <time
      lang={locale}
      dir="auto"
      {...props}
      ref={ref}
      dateTime={dateTime}
      className={classes('s2g-duration', className)}
    >
      {spokenLabel ? (
        <>
          <bdi dir="ltr" aria-hidden="true">
            {label}
          </bdi>
          <span className="s2g-duration-spoken">{spokenLabel}</span>
        </>
      ) : (
        label
      )}
    </time>
  );
});
