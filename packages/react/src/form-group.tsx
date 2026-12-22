'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useFieldMessages, type FieldErrors } from './field-messages.js';

export type FormGroupProps = ControlProps<'fieldset'> & {
  legend: ReactNode;
  hint?: string;
  error?: FieldErrors;
  children: ReactNode;
};

export const FormGroup = forwardRef<HTMLFieldSetElement, FormGroupProps>(function FormGroup(
  { legend, hint, error, children, className, ...props },
  ref,
) {
  const messages = useFieldMessages(props, hint, error);

  return (
    <fieldset
      {...props}
      {...messages.attributes}
      ref={ref}
      className={classes('s2g-form-group', className)}
    >
      <legend>{legend}</legend>
      {messages.hint}
      {children}
      {messages.error}
    </fieldset>
  );
});
