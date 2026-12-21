import { createElement, forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type TypographyProps = ControlProps<'span'> & {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'small';
  variant?: 'title' | 'heading' | 'body' | 'caption';
};

export const Typography = forwardRef<HTMLElement, TypographyProps>(function Typography(
  { as = 'p', variant = 'body', className, ...props },
  ref,
) {
  return createElement(as, {
    ...props,
    ref,
    className: classes('s2g-typography', className),
    'data-variant': variant,
  });
});
