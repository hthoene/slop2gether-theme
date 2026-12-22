'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';

export const lapTimesTexts = {
  lap: 'Lap',
  split: 'Lap time',
  total: 'Total',
  best: 'Best',
  onTarget: 'On target',
  faster: 'faster',
  slower: 'slower',
  difference: (seconds: string, direction: string) => `${seconds}\u00a0s ${direction}`,
};

export type LapTimesProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  totalsMs: readonly number[];
  targetMs?: number;
  labels?: Partial<typeof lapTimesTexts>;
};

function twoDigits(value: number) {
  return String(value).padStart(2, '0');
}

function hundredths(totalMs: number, previousMs: number) {
  return Math.floor(totalMs / 10) - Math.floor(previousMs / 10);
}

function decimalSeparator(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(0.1);
  return parts.find(({ type }) => type === 'decimal')!.value;
}

export function formatLapTime(totalMs: number, previousMs = 0, locale?: string) {
  const ticks = hundredths(totalMs, previousMs);
  const minutes = twoDigits(Math.floor(ticks / 6000));
  const seconds = twoDigits(Math.floor(ticks / 100) % 60);
  return `${minutes}:${seconds}${locale ? decimalSeparator(locale) : '.'}${twoDigits(ticks % 100)}`;
}

function difference(
  ticks: number,
  labels: typeof lapTimesTexts,
  formatSeconds: (seconds: number) => string,
) {
  if (ticks === 0) return labels.onTarget;
  const seconds = formatSeconds(Math.abs(ticks) / 100);
  return labels.difference(seconds, ticks < 0 ? labels.faster : labels.slower);
}

export const LapTimes = forwardRef<HTMLDivElement, LapTimesProps>(function LapTimes(
  { label, totalsMs, targetMs, labels: customLabels, className, ...props },
  ref,
) {
  const labels = useTexts('LapTimes', lapTimesTexts, customLabels);
  const locale = useLocale() ?? 'en';
  const seconds = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, useGrouping: false });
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
            <th scope="col">{labels.lap}</th>
            <th scope="col">{labels.split}</th>
            <th scope="col">{labels.total}</th>
          </tr>
        </thead>
        <tbody>
          {rows.reverse().map(({ lap, total, previous, duration }) => (
            <tr key={lap}>
              <th scope="row">
                {lap}
                {showBest && duration === fastest && <span> {labels.best}</span>}
              </th>
              <td>
                {formatLapTime(total, previous, locale)}
                {target > 0 && Number.isFinite(target) && (
                  <small>{difference(duration - target, labels, seconds.format)}</small>
                )}
              </td>
              <td>{formatLapTime(total, 0, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
