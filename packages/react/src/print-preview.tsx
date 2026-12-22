import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type PrintPreviewProps = Omit<ControlProps<'ol'>, 'children'> & {
  label: string;
  items: readonly ReactNode[];
  perPage?: 1 | 2 | 4;
};

export const PrintPreview = forwardRef<HTMLOListElement, PrintPreviewProps>(function PrintPreview(
  { label, items, perPage = 1, className, ...props },
  ref,
) {
  if (!items.length) return null;
  const count = Math.ceil(items.length / perPage);
  return (
    <ol
      {...props}
      ref={ref}
      aria-label={label}
      className={classes('s2g-print-preview', className)}
      data-per-page={perPage}
    >
      {Array.from({ length: count }, (_, page) => (
        <li key={page}>
          {items.slice(page * perPage, (page + 1) * perPage).map((item, index) => (
            <div key={index}>{item}</div>
          ))}
        </li>
      ))}
    </ol>
  );
});
