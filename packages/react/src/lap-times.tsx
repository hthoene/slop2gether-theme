import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type LapTimesProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  totalsMs: readonly number[];
  targetMs?: number;
  labels?: Partial<
    Record<'lap' | 'split' | 'total' | 'best' | 'faster' | 'slower' | 'onTarget', string>
  >;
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

function difference(ticks: number, labels: LapTimesProps['labels']) {
  if (ticks === 0) return labels?.onTarget ?? 'On target';
  const direction = ticks < 0 ? (labels?.faster ?? 'faster') : (labels?.slower ?? 'slower');
  return `${(Math.abs(ticks) / 100).toFixed(2)}\u00a0s ${direction}`;
}

export const LapTimes = forwardRef<HTMLDivElement, LapTimesProps>(function LapTimes(
  { label, totalsMs, targetMs, labels, className, ...props },
  ref,
) {
  if (!totalsMs.length) return null;
  const target = hundredths(targetMs ?? 0, 0);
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
              <td>
                {formatLapTime(total, previous)}
                {target > 0 && Number.isFinite(target) && (
                  <small>{difference(duration - target, labels)}</small>
                )}
              </td>
              <td>{formatLapTime(total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
