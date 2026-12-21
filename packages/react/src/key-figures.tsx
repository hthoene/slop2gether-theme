import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type KeyFiguresProps = Omit<ControlProps<'div'>, 'children'> & {
  caption: string;
  finding: ReactNode;
  category: string;
  unit: string;
  figures: readonly { label: string; value: string }[];
  source: ReactNode;
};

export const KeyFigures = forwardRef<HTMLDivElement, KeyFiguresProps>(function KeyFigures(
  { caption, finding, category, unit, figures, source, className, ...props },
  ref,
) {
  if (!figures.length) return null;
  return (
    <div {...props} ref={ref} className={classes('s2g-key-figures', className)}>
      <table>
        <caption>
          <strong>{caption}</strong>
          {finding}
        </caption>
        <thead>
          <tr>
            <th scope="col">{category}</th>
            <th scope="col">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {figures.map(({ label, value }) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{source}</p>
    </div>
  );
});
