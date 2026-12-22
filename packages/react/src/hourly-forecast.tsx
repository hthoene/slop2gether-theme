import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ForecastHour = {
  dateTime: string;
  time: string;
  rainChance: number | null;
  temperature: string | null;
  wind: string | null;
};

export type ForecastSunEvent = Pick<ForecastHour, 'dateTime' | 'time'> & {
  event: 'sunrise' | 'sunset';
};

export type HourlyForecastProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  hours: readonly (ForecastHour | ForecastSunEvent)[];
  labels?: Partial<
    Record<'time' | 'rain' | 'temperature' | 'wind' | 'missing' | 'sunrise' | 'sunset', string>
  >;
};

function RainChance({ chance, missing }: { chance: number | null; missing: string }) {
  if (chance === null || !(chance >= 0 && chance <= 100)) return missing;
  const percent = `${chance}%`;
  return (
    <span data-rain="">
      <span aria-hidden="true">
        <span style={{ inlineSize: percent }} />
      </span>
      {percent}
    </span>
  );
}

function SunEvent({
  event,
  labels,
}: {
  event: ForecastSunEvent['event'];
  labels: HourlyForecastProps['labels'];
}) {
  const rising = event === 'sunrise';
  return (
    <td colSpan={3}>
      <span>
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 19h20M6 19a6 6 0 0 1 12 0M3 11l2 2m14 0 2-2" />
          <path d={rising ? 'M12 9V2m-3 3 3-3 3 3' : 'M12 2v7m-3-3 3 3 3-3'} />
        </svg>
        {labels?.[event] ?? (rising ? 'Sunrise' : 'Sunset')}
      </span>
    </td>
  );
}

export const HourlyForecast = forwardRef<HTMLDivElement, HourlyForecastProps>(
  function HourlyForecast({ label, hours, labels, className, ...props }, ref) {
    const missing = labels?.missing ?? '—';
    if (!hours.length) return null;
    return (
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        {...props}
        ref={ref}
        className={classes('s2g-hourly-forecast', className)}
      >
        <table aria-label={label}>
          <thead>
            <tr>
              <th scope="col">{labels?.time ?? 'Time'}</th>
              <th scope="col">{labels?.rain ?? 'Rain'}</th>
              <th scope="col">{labels?.temperature ?? 'Temp'}</th>
              <th scope="col">{labels?.wind ?? 'Wind'}</th>
            </tr>
          </thead>
          <tbody>
            {hours.map((row) => (
              <tr key={`${row.dateTime}-${'event' in row ? row.event : 'hour'}`}>
                <th scope="row">
                  <time dateTime={row.dateTime}>{row.time}</time>
                </th>
                {'event' in row ? (
                  <SunEvent event={row.event} labels={labels} />
                ) : (
                  <>
                    <td>
                      <RainChance chance={row.rainChance} missing={missing} />
                    </td>
                    <td>{row.temperature ?? missing}</td>
                    <td>{row.wind ?? missing}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
);
