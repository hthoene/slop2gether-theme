'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { useNumbers, useTexts } from './language.js';

export const hourlyForecastTexts = {
  missing: '—',
  time: 'Time',
  rain: 'Rain',
  temperature: 'Temp',
  wind: 'Wind',
  sunrise: 'Sunrise',
  sunset: 'Sunset',
};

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
  labels?: Partial<typeof hourlyForecastTexts>;
};

function RainChance({ chance, missing }: { chance: number | null; missing: string }) {
  const { percent: format } = useNumbers();
  if (chance === null || !(chance >= 0 && chance <= 100)) return missing;
  const percent = `${chance}%`;
  return (
    <span data-rain="">
      <span aria-hidden="true">
        <span style={{ inlineSize: percent }} />
      </span>
      {format(chance)}
    </span>
  );
}

function SunEvent({
  event,
  labels,
}: {
  event: ForecastSunEvent['event'];
  labels: typeof hourlyForecastTexts;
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
        {labels[event]}
      </span>
    </td>
  );
}

export const HourlyForecast = forwardRef<HTMLDivElement, HourlyForecastProps>(
  function HourlyForecast({ label, hours, labels: customLabels, className, ...props }, ref) {
    const labels = useTexts('HourlyForecast', hourlyForecastTexts, customLabels);
    const missing = labels.missing;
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
              <th scope="col">{labels.time}</th>
              <th scope="col">{labels.rain}</th>
              <th scope="col">{labels.temperature}</th>
              <th scope="col">{labels.wind}</th>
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
