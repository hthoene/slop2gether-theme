import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type RadioProps = Omit<ControlProps<'input'>, 'children' | 'type' | 'role' | 'aria-checked'>;

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { className, ...props },
  ref,
) {
  return <input {...props} ref={ref} type="radio" className={classes('s2g-radio', className)} />;
});
