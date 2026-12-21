import { forwardRef, type ReactElement } from 'react';
import { classes, type ControlProps } from './control.js';

const symbols = { up: '↑', down: '↓', unchanged: '=' };

export type MetricProps = Omit<ControlProps<'dl'>, 'children'> & {
  label: string;
  value: string | number | ReactElement | null;
  missingLabel?: string;
  comparison?: {
    text: string;
    direction?: keyof typeof symbols;
  };
};

export const Metric = forwardRef<HTMLDListElement, MetricProps>(function Metric(
  { label, value, missingLabel = 'No data', comparison, className, ...props },
  ref,
) {
  const missing =
    value === null || value === '' || (typeof value === 'number' && !Number.isFinite(value));

  return (
    <dl {...props} ref={ref} className={classes('s2g-metric', className)}>
      <dt>{label}</dt>
      <dd>
        <span className="s2g-metric-value" data-missing={missing || undefined}>
          {missing ? missingLabel : value}
        </span>
        {!missing && comparison && (
          <span className="s2g-metric-comparison">
            {comparison.direction && (
              <span aria-hidden="true">{symbols[comparison.direction]}</span>
            )}
            {comparison.text}
          </span>
        )}
      </dd>
    </dl>
  );
});
