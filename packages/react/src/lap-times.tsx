import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type LapTimesProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  totalsMs: readonly number[];
  labels?: Partial<Record<'lap' | 'split' | 'total' | 'best', string>>;
};

function twoDigits(value: number) {
  return String(value).padStart(2, '0');
}

function hundredths(totalMs: number, previousMs: number) {
  return Math.floor(totalMs / 10) - Math.floor(previousMs / 10);
}

export function formatLapTime(totalMs: number, previousMs = 0) {
  const ticks = hundredths(totalMs, previousMs);
  const minutes = twoDigits(Math.floor(ticks / 6000));
  const seconds = twoDigits(Math.floor(ticks / 100) % 60);
  return `${minutes}:${seconds}.${twoDigits(ticks % 100)}`;
}

export const LapTimes = forwardRef<HTMLDivElement, LapTimesProps>(function LapTimes(
  { label, totalsMs, labels, className, ...props },
  ref,
) {
  if (!totalsMs.length) return null;
  const rows = totalsMs.map((total, index) => {
    const previous = totalsMs[index - 1] ?? 0;
    return { lap: index + 1, total, previous, duration: hundredths(total, previous) };
  });
  const fastest = rows.reduce((best, row) => Math.min(best, row.duration), Infinity);
  const showBest = rows.some((row) => row.duration > fastest);
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      {...props}
      ref={ref}
      className={classes('s2g-lap-times', className)}
    >
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">{labels?.lap ?? 'Lap'}</th>
            <th scope="col">{labels?.split ?? 'Lap time'}</th>
            <th scope="col">{labels?.total ?? 'Total'}</th>
          </tr>
        </thead>
        <tbody>
          {rows.reverse().map(({ lap, total, previous, duration }) => (
            <tr key={lap}>
              <th scope="row">
                {lap}
                {showBest && duration === fastest && <span> {labels?.best ?? 'Best'}</span>}
              </th>
              <td>{formatLapTime(total, previous)}</td>
              <td>{formatLapTime(total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
