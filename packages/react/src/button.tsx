import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ButtonProps = ControlProps<'button'> & {
  variant?: 'primary' | 'secondary';
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', type = 'button', className, ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={classes('s2g-button', className)}
      data-variant={variant}
    />
  );
});
