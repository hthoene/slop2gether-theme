import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type ButtonProps = ControlProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'destructive';
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', type = 'button', loading = false, className, ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={loading || props.disabled}
      aria-busy={loading || props['aria-busy']}
      className={classes('s2g-button', className)}
      data-variant={variant}
    />
  );
});
