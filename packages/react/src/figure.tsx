import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type FigureProps = Omit<ControlProps<'figure'>, 'children'> & {
  children: ReactElement;
  heading?: ReactNode;
  caption?: ReactNode;
  credit?: ReactNode;
};

function hasContent(value: ReactNode) {
  return value != null && typeof value !== 'boolean' && value !== '';
}

export const Figure = forwardRef<HTMLElement, FigureProps>(function Figure(
  { children, heading, caption, credit, className, ...props },
  ref,
) {
  const showCredit = hasContent(credit);
  return (
    <figure {...props} ref={ref} className={classes('s2g-figure', className)}>
      {hasContent(heading) && <div className="s2g-figure-heading">{heading}</div>}
      {children}
      {(hasContent(caption) || showCredit) && (
        <figcaption>
          {caption}
          {showCredit && <span className="s2g-figure-credit">{credit}</span>}
        </figcaption>
      )}
    </figure>
  );
});
