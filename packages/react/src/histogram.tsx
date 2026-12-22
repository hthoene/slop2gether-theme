import { forwardRef } from 'react';
import { histogramPath } from '@slop2gether/theme/components/histogram.mjs';
import { classes, type ControlProps } from './control.js';

export { brightnessBins } from '@slop2gether/theme/components/histogram.mjs';

export type HistogramProps = Omit<ControlProps<'div'>, 'children'> & {
  bins: readonly number[];
  label: string;
  startLabel: string;
  endLabel: string;
  scale?: 'linear' | 'log';
};

export const Histogram = forwardRef<HTMLDivElement, HistogramProps>(function Histogram(
  { bins, label, startLabel, endLabel, scale, className, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-histogram', className)}
      role="img"
      aria-label={label}
    >
      <svg viewBox={`0 0 ${bins.length || 1} 100`} preserveAspectRatio="none" aria-hidden="true">
        <path d={histogramPath(bins, scale)} />
      </svg>
      <bdi>{startLabel}</bdi>
      <bdi>{endLabel}</bdi>
    </div>
  );
});
