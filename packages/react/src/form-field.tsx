import { cloneElement, forwardRef, useId, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

type FieldAttributes = Pick<ControlProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>;

export type FormFieldProps = Omit<ControlProps<'div'>, 'children'> & {
  label: ReactNode;
  hint?: string;
  error?: string | null;
  children: ReactElement<FieldAttributes>;
};

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  { label, hint, error, children, className, ...props },
  ref,
) {
  const baseId = useId();
  const id = children.props.id ?? baseId;
  const hintId = hint ? `${baseId}-hint` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const descriptions = [children.props['aria-describedby'], hintId, errorId].filter(Boolean);

  return (
    <div {...props} ref={ref} className={classes('s2g-form-field', className)}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, {
        id,
        'aria-describedby': descriptions.join(' ') || undefined,
        'aria-invalid': error ? true : children.props['aria-invalid'],
      })}
      {hint && (
        <div className="s2g-form-field-hint" id={hintId}>
          {hint}
        </div>
      )}
      {error && (
        <div className="s2g-form-field-error" id={errorId}>
          {error}
        </div>
      )}
    </div>
  );
});
