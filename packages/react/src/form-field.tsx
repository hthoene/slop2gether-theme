'use client';

import { cloneElement, forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useFieldMessages, type FieldErrors } from './field-messages.js';

type FieldAttributes = Pick<ControlProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>;

export type FormFieldProps = Omit<ControlProps<'div'>, 'children'> & {
  label: ReactNode;
  hint?: string;
  error?: FieldErrors;
  children: ReactElement<FieldAttributes>;
};

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  { label, hint, error, children, className, ...props },
  ref,
) {
  const messages = useFieldMessages(children.props, hint, error);
  const id = children.props.id ?? messages.baseId;

  return (
    <div {...props} ref={ref} className={classes('s2g-form-field', className)}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, { id, ...messages.attributes })}
      {messages.hint}
      {messages.error}
    </div>
  );
});
