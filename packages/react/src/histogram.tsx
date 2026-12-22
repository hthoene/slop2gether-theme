import { forwardRef } from 'react';
import { histogramHeights, histogramPath } from '@slop2gether/theme/components/histogram.mjs';
import { classes, type ControlProps } from './control.js';

export { brightnessBins } from '@slop2gether/theme/components/histogram.mjs';

export type HistogramProps = Omit<ControlProps<'div'>, 'children'> & {
  bins: readonly number[];
  label: string;
  scale?: 'linear' | 'log';
} & (
    | { startLabel: string; endLabel: string; binLabels?: never; formatCount?: never }
    | {
        binLabels: readonly string[];
        formatCount?: (count: number) => string;
        startLabel?: never;
        endLabel?: never;
      }
  );

type BinTextProps = {
  bins: readonly number[];
  labels: readonly string[];
  scale?: 'linear' | 'log';
  format?: (count: number) => string;
};

function BinText({ bins, labels, scale, format = String }: BinTextProps) {
  const heights = histogramHeights(bins, scale);
  const columns = { gridTemplateColumns: `repeat(${bins.length || 1}, minmax(0, 1fr))` };
  return (
    <>
      <div data-counts="" style={columns}>
        {bins.map((count, index) => {
          const style: ControlProps<'bdi'>['style'] = { '--s2g-histogram-value': heights[index] };
          return (
            <bdi key={index} style={style}>
              {format(count)}
            </bdi>
          );
        })}
      </div>
      <div data-bins="" style={columns}>
        {bins.map((_, index) => (
          <bdi key={index}>{labels[index]}</bdi>
        ))}
      </div>
    </>
  );
}

export const Histogram = forwardRef<HTMLDivElement, HistogramProps>(function Histogram(
  { bins, label, startLabel, endLabel, binLabels, formatCount, scale, className, ...props },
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
      {binLabels ? (
        <BinText bins={bins} labels={binLabels} scale={scale} format={formatCount} />
      ) : (
        <>
          <bdi>{startLabel}</bdi>
          <bdi>{endLabel}</bdi>
        </>
      )}
    </div>
  );
});
