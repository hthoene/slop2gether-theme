import { forwardRef, type ReactElement } from 'react';
import { Button, type ButtonProps } from './button.js';
import { classes } from './control.js';

export type IconButtonProps = Omit<ButtonProps, 'children' | 'aria-label' | 'aria-labelledby'> & {
  label: string;
  children: ReactElement;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, className, ...props },
  ref,
) {
  return (
    <Button
      {...props}
      ref={ref}
      aria-label={label}
      className={classes('s2g-icon-button', className)}
    >
      <span aria-hidden="true">{children}</span>
    </Button>
  );
});
