import { forwardRef, type MouseEvent } from 'react';
import { classes, type ControlProps } from './control.js';

export type ButtonProps = ControlProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'destructive';
  loading?: boolean;
};

function preventActivation(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault();
  event.stopPropagation();
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', type = 'button', loading = false, className, ...props },
  ref,
) {
  const ariaDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      onClickCapture={ariaDisabled ? preventActivation : props.onClickCapture}
      disabled={loading || props.disabled}
      aria-busy={loading || props['aria-busy']}
      className={classes('s2g-button', className)}
      data-variant={variant}
    />
  );
});
