import { forwardRef, useId, type ReactNode } from 'react';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
import { classes } from './control.js';
import { DateField } from './date-field.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';

export type DateRange = { start: string; end: string };

export type DateRangeFieldProps = Omit<FormGroupProps, 'children' | 'error'> & {
  value: DateRange;
  onValueChange: (range: DateRange) => void;
  startLabel?: ReactNode;
  endLabel?: ReactNode;
  startName?: string;
  endName?: string;
  orderError?: string;
  required?: boolean;
  min?: string;
  max?: string;
};

function isReversed({ start, end }: DateRange) {
  return isCalendarDate(start) && isCalendarDate(end) && start > end;
}

export const DateRangeField = forwardRef<HTMLFieldSetElement, DateRangeFieldProps>(
  function DateRangeField(
    {
      value,
      onValueChange,
      startLabel = 'Start date',
      endLabel = 'End date',
      startName,
      endName,
      orderError = 'Choose an end date on or after the start date.',
      required,
      min,
      max,
      className,
      ...group
    },
    ref,
  ) {
    const errorId = useId();
    const fieldProps = { form: group.form, min, max, required };
    const error = isReversed(value) ? orderError : '';

    return (
      <FormGroup {...group} ref={ref} className={classes('s2g-date-range-field', className)}>
        <div className="s2g-date-range-inputs">
          <FormField label={startLabel}>
            <DateField
              name={startName}
              {...fieldProps}
              value={value.start}
              onChange={(event) => onValueChange({ ...value, start: event.currentTarget.value })}
            />
          </FormField>
          <FormField label={endLabel}>
            <DateField
              name={endName}
              {...fieldProps}
              value={value.end}
              onChange={(event) => onValueChange({ ...value, end: event.currentTarget.value })}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              validationError={error}
            />
          </FormField>
        </div>
        <div className="s2g-form-field-error" id={errorId} aria-live="polite">
          {error}
        </div>
      </FormGroup>
    );
  },
);
