import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type SkeletonProps = Omit<
  ControlProps<'span'>,
  'children' | 'dangerouslySetInnerHTML' | 'aria-hidden' | 'role' | 'tabIndex'
> & {
  variant?: 'text' | 'image' | 'avatar';
};

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { variant = 'text', className, ...props },
  ref,
) {
  return (
    <span
      {...props}
      ref={ref}
      className={classes('s2g-skeleton', className)}
      data-variant={variant}
      aria-hidden="true"
    />
  );
});
