import { forwardRef } from 'react';
import {
  splitHighlights,
  type HighlightOptions,
  type HighlightQuery,
} from '@slop2gether/theme/components/highlight.mjs';
import { classes, type ControlProps } from './control.js';

export type HighlightProps = Omit<ControlProps<'span'>, 'children'> &
  HighlightOptions & {
    children: string;
    query: HighlightQuery;
  };

export const Highlight = forwardRef<HTMLSpanElement, HighlightProps>(function Highlight(
  { children, query, ignoreAccents, className, ...props },
  ref,
) {
  return (
    <span {...props} ref={ref} className={classes('s2g-highlight', className)}>
      {splitHighlights(children, query, { ignoreAccents }).map(({ text, match }, index) =>
        match ? <mark key={index}>{text}</mark> : text,
      )}
    </span>
  );
});
