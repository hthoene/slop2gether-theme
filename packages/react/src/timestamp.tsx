'use client';

import { forwardRef, useEffect, useId, useReducer, useRef } from 'react';
import { connectPopover } from '@slop2gether/theme/components/popover.mjs';
import {
  formatTimestamp,
  type TimestampOptions,
} from '@slop2gether/theme/components/timestamp.mjs';
import { classes, type ControlProps } from './control.js';
import { useLocale } from './language.js';

function useRefreshAt(nextUpdate?: number) {
  const [, refresh] = useReducer((tick: number) => tick + 1, 0);
  useEffect(() => {
    if (nextUpdate === undefined) return;
    const timer = setTimeout(refresh, nextUpdate - Date.now());
    return () => clearTimeout(timer);
  }, [nextUpdate]);
}

export type TimestampProps = Omit<ControlProps<'time'>, 'children' | 'dateTime'> &
  TimestampOptions & {
    value: string | number | Date;
  };

export const Timestamp = forwardRef<HTMLTimeElement, TimestampProps>(function Timestamp(
  {
    value,
    locale: ownLocale,
    timeZone,
    compact,
    relative,
    relativeStyle,
    now,
    className,
    ...props
  },
  ref,
) {
  const locale = useLocale(ownLocale);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const options = { locale, timeZone, compact, relative, relativeStyle, now };
  const { dateTime, absolute, label, nextUpdate } = formatTimestamp(value, options);
  const hasDetails = label !== undefined;

  useEffect(() => {
    if (trigger.current && panel.current) return connectPopover(trigger.current, panel.current);
  }, [hasDetails]);

  useRefreshAt(now === undefined ? nextUpdate : undefined);

  return (
    <time
      lang={locale}
      dir="auto"
      {...props}
      ref={ref}
      dateTime={dateTime}
      className={classes('s2g-timestamp', className)}
    >
      {hasDetails ? (
        <>
          <button type="button" ref={trigger} popoverTarget={id} aria-describedby={id}>
            {label}
          </button>
          <span ref={panel} id={id} className="s2g-popover" popover="auto">
            {absolute}
          </span>
        </>
      ) : (
        absolute
      )}
    </time>
  );
});
