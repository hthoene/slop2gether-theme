import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type DescriptionListItem = {
  id: string;
  label: string;
  value: ReactNode;
};

export type DescriptionListProps = Omit<ControlProps<'dl'>, 'children'> & {
  items: readonly DescriptionListItem[];
  missingLabel?: string;
};

export const DescriptionList = forwardRef<HTMLDListElement, DescriptionListProps>(
  function DescriptionList({ items, missingLabel, className, ...props }, ref) {
    if (!items.length) return null;

    return (
      <dl {...props} className={classes('s2g-description-list', className)} ref={ref}>
        {items.map(({ id, label, value }) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>{value == null || value === '' ? (missingLabel ?? value) : value}</dd>
          </div>
        ))}
      </dl>
    );
  },
);
