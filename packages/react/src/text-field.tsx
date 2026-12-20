import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type TextFieldProps = Omit<ControlProps<'input'>, 'children' | 'type'> & {
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
};

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { type = 'text', className, ...props },
  ref,
) {
  return (
    <input {...props} ref={ref} type={type} className={classes('s2g-text-field', className)} />
  );
});
