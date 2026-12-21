import { forwardRef, type ReactElement } from 'react';
import { classes, type ControlProps } from './control.js';

const symbols = { up: '↑', down: '↓', unchanged: '=' };

export type MetricProps = Omit<ControlProps<'dl'>, 'children'> & {
  label: string;
  value: string | number | ReactElement;
  comparison?: {
    text: string;
    direction?: keyof typeof symbols;
  };
};

export const Metric = forwardRef<HTMLDListElement, MetricProps>(function Metric(
  { label, value, comparison, className, ...props },
  ref,
) {
  return (
    <dl {...props} ref={ref} className={classes('s2g-metric', className)}>
      <dt>{label}</dt>
      <dd>
        <span className="s2g-metric-value">{value}</span>
        {comparison && (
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
