'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { useHeldFocus } from './held-focus.js';

export type ButtonProps = ControlProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'destructive';
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', type = 'button', loading = false, className, ...props },
  ref,
) {
  const held = useHeldFocus({ ...props, disabled: loading || props.disabled });
  return (
    <button
      {...props}
      {...held}
      ref={ref}
      type={type}
      aria-busy={loading || props['aria-busy']}
      className={classes('s2g-button', className)}
      data-variant={variant}
    />
  );
});
