import { forwardRef } from 'react';
import { splitHighlights } from '@slop2gether/theme/components/highlight.mjs';
import { classes, type ControlProps } from './control.js';

export type HighlightProps = Omit<ControlProps<'span'>, 'children'> & {
  children: string;
  query: string;
};

export const Highlight = forwardRef<HTMLSpanElement, HighlightProps>(function Highlight(
  { children, query, className, ...props },
  ref,
) {
  return (
    <span {...props} ref={ref} className={classes('s2g-highlight', className)}>
      {splitHighlights(children, query).map(({ text, match }, index) =>
        match ? <mark key={index}>{text}</mark> : text,
      )}
    </span>
  );
});
