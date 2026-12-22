import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ForecastHour = {
  dateTime: string;
  time: string;
  rainChance: number | null;
  temperature: string | null;
  wind: string | null;
};

export type HourlyForecastProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  hours: readonly ForecastHour[];
  labels?: Partial<Record<'time' | 'rain' | 'temperature' | 'wind' | 'missing', string>>;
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
            {hours.map(({ dateTime, time, rainChance, temperature, wind }) => (
              <tr key={dateTime}>
                <th scope="row">
                  <time dateTime={dateTime}>{time}</time>
                </th>
                <td>
                  <RainChance chance={rainChance} missing={missing} />
                </td>
                <td>{temperature ?? missing}</td>
                <td>{wind ?? missing}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
);
