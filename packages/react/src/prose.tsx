import { createElement, forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ProseProps = ControlProps<'article'> & {
  as?: 'article' | 'section' | 'div';
};

export const Prose = forwardRef<HTMLElement, ProseProps>(function Prose(
  { as = 'article', className, ...props },
  ref,
) {
  return createElement(as, {
    ...props,
    ref,
    className: classes('s2g-prose', className),
  });
});
