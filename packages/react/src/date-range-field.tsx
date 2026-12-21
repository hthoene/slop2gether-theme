import { forwardRef, useId, type ReactNode } from 'react';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
import { Button } from './button.js';
import { classes } from './control.js';
import { DateField, type DateFieldProps } from './date-field.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { Stack } from './stack.js';

export type DateRange = { start: string; end: string };

export type DateRangePreset = DateRange & { label: string };

export type DateRangeFieldProps = Omit<FormGroupProps, 'children' | 'error'> & {
  value: DateRange;
  onValueChange: (range: DateRange) => void;
  presets?: readonly DateRangePreset[];
  startLabel?: ReactNode;
  endLabel?: ReactNode;
  startName?: string;
  endName?: string;
  orderError?: string;
  required?: boolean;
  min?: string;
  max?: string;
  isDateDisabled?: DateFieldProps['isDateDisabled'];
};

function isReversed({ start, end }: DateRange) {
  return isCalendarDate(start) && isCalendarDate(end) && start > end;
}

function RangePresets({
  presets,
  min = '',
  max = '',
  isDateDisabled,
  value,
  onValueChange,
}: Pick<
  DateRangeFieldProps,
  'presets' | 'min' | 'max' | 'isDateDisabled' | 'value' | 'onValueChange'
>) {
  if (!presets?.length) return null;
  const hasMin = isCalendarDate(min);
  const hasMax = isCalendarDate(max);
  const current = presets.findIndex(({ start, end }) => start === value.start && end === value.end);

  return (
    <Stack className="s2g-date-range-presets" direction="row" gap="small">
      {presets.map(({ label, start, end }, index) => {
        const disabled =
          !isCalendarDate(start) ||
          !isCalendarDate(end) ||
          start > end ||
          (hasMin && start < min) ||
          (hasMax && end > max) ||
          isDateDisabled?.(start) ||
          isDateDisabled?.(end);
        const active = !disabled && current === index;

        return (
          <Button
            key={label}
            disabled={disabled}
            variant={active ? 'primary' : 'secondary'}
            aria-current={active || undefined}
            onClick={() => onValueChange({ start, end })}
          >
            {label}
          </Button>
        );
      })}
    </Stack>
  );
}

export const DateRangeField = forwardRef<HTMLFieldSetElement, DateRangeFieldProps>(
  function DateRangeField(
    {
      value,
      onValueChange,
      presets,
      startLabel = 'Start date',
      endLabel = 'End date',
      startName,
      endName,
      orderError = 'Choose an end date on or after the start date.',
      required,
      min,
      max,
      isDateDisabled,
      className,
      ...group
    },
    ref,
  ) {
    const errorId = useId();
    const fieldProps = { form: group.form, min, max, required, isDateDisabled };
    const error = isReversed(value) ? orderError : '';

    return (
      <FormGroup {...group} ref={ref} className={classes('s2g-date-range-field', className)}>
        <RangePresets
          presets={presets}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          value={value}
          onValueChange={onValueChange}
        />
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
