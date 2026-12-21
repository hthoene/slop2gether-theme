import { forwardRef } from 'react';
import { formatDuration, type DurationOptions } from '@slop2gether/theme/components/duration.mjs';
import { classes, type ControlProps } from './control.js';

export type DurationProps = Omit<ControlProps<'time'>, 'children' | 'dateTime'> &
  DurationOptions & {
    seconds: number;
  };

export const Duration = forwardRef<HTMLTimeElement, DurationProps>(function Duration(
  { seconds, locale, unitDisplay, className, ...props },
  ref,
) {
  const { dateTime, label } = formatDuration(seconds, { locale, unitDisplay });

  return (
    <time
      lang={locale}
      dir="auto"
      {...props}
      ref={ref}
      dateTime={dateTime}
      className={classes('s2g-duration', className)}
    >
      {label}
    </time>
  );
});
