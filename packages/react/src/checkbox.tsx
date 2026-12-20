import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type CheckboxProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'role' | 'aria-checked'
>;

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { className, ...props },
  ref,
) {
  return (
    <input {...props} ref={ref} type="checkbox" className={classes('s2g-checkbox', className)} />
  );
});
