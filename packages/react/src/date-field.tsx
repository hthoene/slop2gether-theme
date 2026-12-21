import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { connectDateField, validateDateField } from '@slop2gether/theme/components/date-field.mjs';
import { classes, type ControlProps } from './control.js';

export type DateFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'list'
> & {
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  isDateDisabled?: (date: string) => boolean;
  pickerLabel?: string;
  validationError?: string;
};

export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(function DateField(
  { className, isDateDisabled, pickerLabel, validationError, ...props },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  useEffect(
    () => connectDateField(input.current!, pickerLabel, isDateDisabled),
    [pickerLabel, props.form, isDateDisabled],
  );
  useEffect(() => validateDateField(input.current!));

  return (
    <div className="s2g-date-control">
      <input
        placeholder="YYYY-MM-DD"
        autoComplete="off"
        {...props}
        ref={input}
        type="text"
        data-s2g-date-error={validationError || undefined}
        className={classes('s2g-text-field s2g-date-field', className)}
      />
    </div>
  );
});
