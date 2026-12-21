import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type StackProps = ControlProps<'div'> & {
  direction?: 'column' | 'row';
  gap?: 'small' | 'medium' | 'large';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'space-between';
};

export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { direction, gap, align, justify, className, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-stack', className)}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
    />
  );
});
