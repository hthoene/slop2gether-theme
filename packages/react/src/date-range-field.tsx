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
  minDays?: number;
  minDaysError?: string;
  maxDays?: number;
  maxDaysError?: string;
  required?: boolean;
  min?: string;
  max?: string;
  isDateDisabled?: DateFieldProps['isDateDisabled'];
  checkInteriorDates?: boolean;
  disabledDateError?: string;
};

type RangeRules = Pick<
  DateRangeFieldProps,
  'min' | 'max' | 'minDays' | 'maxDays' | 'isDateDisabled' | 'checkInteriorDates'
>;

const dayMs = 86_400_000;

function isDayLimit(days?: number): days is number {
  return days !== undefined && Number.isInteger(days) && days > 0;
}

function rangeIssue(
  { start, end }: DateRange,
  { min = '', max = '', minDays, maxDays, isDateDisabled, checkInteriorDates }: RangeRules,
) {
  if (!isCalendarDate(start) || !isCalendarDate(end)) return 'invalid';
  if (start > end) return 'order';
  const startTime = Date.parse(start);
  const endTime = Date.parse(end);
  const days = (endTime - startTime) / dayMs + 1;
  if (isDayLimit(minDays) && days < minDays) return 'tooShort';
  if (isDayLimit(maxDays) && days > maxDays) return 'tooLong';
  if ((isCalendarDate(min) && start < min) || (isCalendarDate(max) && end > max)) {
    return 'invalid';
  }
  if (isDateDisabled?.(start) || isDateDisabled?.(end)) return 'invalid';
  if (checkInteriorDates && isDateDisabled) {
    for (let time = startTime + dayMs; time < endTime; time += dayMs) {
      if (isDateDisabled(new Date(time).toISOString().slice(0, 10))) return 'disabled';
    }
  }
}

function RangePresets({
  presets,
  rules,
  value,
  onValueChange,
}: Pick<DateRangeFieldProps, 'presets' | 'value' | 'onValueChange'> & { rules: RangeRules }) {
  if (!presets?.length) return null;
  const current = presets.findIndex(({ start, end }) => start === value.start && end === value.end);

  return (
    <Stack className="s2g-date-range-presets" direction="row" gap="small">
      {presets.map(({ label, start, end }, index) => {
        const disabled = rangeIssue({ start, end }, rules) !== undefined;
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
      minDays,
      minDaysError = `Choose at least ${minDays} calendar days, including both dates.`,
      maxDays,
      maxDaysError = maxDays === 1
        ? 'Choose the same start and end date.'
        : `Choose up to ${maxDays} calendar days, including both dates.`,
      required,
      min,
      max,
      isDateDisabled,
      checkInteriorDates,
      disabledDateError = 'Choose a range without unavailable dates.',
      className,
      ...group
    },
    ref,
  ) {
    const errorId = useId();
    const fieldProps = { form: group.form, min, max, required, isDateDisabled };
    const rules = { min, max, minDays, maxDays, isDateDisabled, checkInteriorDates };
    const issue = rangeIssue(value, checkInteriorDates ? rules : { minDays, maxDays });
    let error = '';
    if (issue === 'order') error = orderError;
    if (issue === 'tooShort') error = minDaysError;
    if (issue === 'tooLong') error = maxDaysError;
    if (issue === 'disabled') error = disabledDateError;

    return (
      <FormGroup {...group} ref={ref} className={classes('s2g-date-range-field', className)}>
        <RangePresets presets={presets} rules={rules} value={value} onValueChange={onValueChange} />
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
