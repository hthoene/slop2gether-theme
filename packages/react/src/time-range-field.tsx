import { forwardRef, useId, type ReactNode } from 'react';
import { isTimeRangeReversed } from '@slop2gether/theme/components/time-field.mjs';
import { classes } from './control.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { TimeField, type TimeFieldProps } from './time-field.js';

export type TimeRange = { start: string; end: string };

export type TimeRangeFieldProps = Omit<FormGroupProps, 'children' | 'error'> &
  Pick<TimeFieldProps, 'min' | 'max' | 'step' | 'disabledTimes' | 'required'> & {
    value: TimeRange;
    onValueChange: (range: TimeRange) => void;
    startLabel?: ReactNode;
    endLabel?: ReactNode;
    startPickerLabel?: string;
    endPickerLabel?: string;
    startName?: string;
    endName?: string;
    allowOvernight?: boolean;
    orderError?: string;
    overnightHint?: string;
  };

export const TimeRangeField = forwardRef<HTMLFieldSetElement, TimeRangeFieldProps>(
  function TimeRangeField(
    {
      value,
      onValueChange,
      startLabel = 'Start time',
      endLabel = 'End time',
      startPickerLabel = 'Choose start time',
      endPickerLabel = 'Choose end time',
      startName,
      endName,
      allowOvernight = false,
      orderError = 'Choose an end time at or after the start time.',
      overnightHint = 'Ends the next day.',
      required,
      min,
      max,
      step,
      disabledTimes,
      className,
      ...group
    },
    ref,
  ) {
    const messageId = useId();
    const fieldProps = { form: group.form, min, max, step, disabledTimes, required };
    const reversed = isTimeRangeReversed(value.start, value.end);
    const invalid = reversed && !allowOvernight;

    return (
      <FormGroup {...group} ref={ref} className={classes('s2g-time-range-field', className)}>
        <div className="s2g-time-range-inputs">
          <FormField label={startLabel}>
            <TimeField
              {...fieldProps}
              name={startName}
              pickerLabel={startPickerLabel}
              value={value.start}
              onChange={(event) => onValueChange({ ...value, start: event.currentTarget.value })}
            />
          </FormField>
          <FormField label={endLabel}>
            <TimeField
              {...fieldProps}
              name={endName}
              pickerLabel={endPickerLabel}
              value={value.end}
              onChange={(event) => onValueChange({ ...value, end: event.currentTarget.value })}
              aria-invalid={invalid || undefined}
              aria-describedby={reversed ? messageId : undefined}
              validationError={invalid ? orderError : undefined}
            />
          </FormField>
        </div>
        <div
          className={invalid ? 's2g-form-field-error' : 's2g-form-field-hint'}
          id={messageId}
          aria-live="polite"
        >
          {reversed && (invalid ? orderError : overnightHint)}
        </div>
      </FormGroup>
    );
  },
);
