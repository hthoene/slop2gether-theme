import { forwardRef, useId, type ReactNode } from 'react';
import { formatDayCount } from '@slop2gether/theme/components/calendar.mjs';
import {
  getDateLimits,
  isCalendarDate,
  type DateFieldCalendarOptions,
} from '@slop2gether/theme/components/date-field.mjs';
import { classes } from './control.js';
import { DateField, type DateFieldProps } from './date-field.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { RangeActions } from './range-actions.js';

export type DateRange = { start: string; end: string };

export type DateRangePreset = DateRange & { label: string; disabledReason?: string };

export type DateRangeFieldProps = Omit<FormGroupProps, 'children' | 'error'> &
  Omit<
    DateFieldCalendarOptions,
    'getEmptyFocusDate' | 'getRange' | 'getRangePreview' | 'rangeLimitMessages'
  > & {
    value: DateRange;
    onValueChange: (range: DateRange) => void;
    presets?: readonly DateRangePreset[];
    clearLabel?: string;
    startLabel?: ReactNode;
    endLabel?: ReactNode;
    startPickerLabel?: string;
    endPickerLabel?: string;
    startName?: string;
    endName?: string;
    orderError?: string;
    previewDayLimits?: boolean;
    minDays?: number;
    minDaysError?: string;
    maxDays?: number;
    maxDaysError?: string;
    required?: boolean;
    readOnly?: DateFieldProps['readOnly'];
    min?: string;
    max?: string;
    isDateDisabled?: DateFieldProps['isDateDisabled'];
    checkInteriorDates?: boolean;
    disabledDateError?: string | ((date: string, reason: string | undefined) => string);
  };

type RangeRules = Pick<
  DateRangeFieldProps,
  'min' | 'max' | 'minDays' | 'maxDays' | 'isDateDisabled' | 'checkInteriorDates'
>;

const dayMs = 86_400_000;
const defaultDisabledDateError = 'Choose a range without unavailable dates.';

function isDayLimit(days?: number): days is number {
  return days !== undefined && Number.isInteger(days) && days > 0;
}

function getRangeDetails(
  { start, end }: DateRange,
  { min = '', max = '', minDays, maxDays, isDateDisabled, checkInteriorDates }: RangeRules,
) {
  if (!isCalendarDate(start) || !isCalendarDate(end)) return { issue: 'invalid' };
  if (start > end) return { issue: 'order' };
  const startTime = Date.parse(start);
  const endTime = Date.parse(end);
  const days = (endTime - startTime) / dayMs + 1;
  if (isDayLimit(minDays) && days < minDays) return { issue: 'tooShort' };
  if (isDayLimit(maxDays) && days > maxDays) return { issue: 'tooLong' };
  if ((isCalendarDate(min) && start < min) || (isCalendarDate(max) && end > max)) {
    return { issue: 'invalid' };
  }
  if (isDateDisabled?.(start) || isDateDisabled?.(end)) return { issue: 'invalid' };
  if (checkInteriorDates && isDateDisabled) {
    for (let time = startTime + dayMs; time < endTime; time += dayMs) {
      const disabledDate = new Date(time).toISOString().slice(0, 10);
      if (isDateDisabled(disabledDate)) return { issue: 'disabled', disabledDate };
    }
  }
  return { days };
}

export const DateRangeField = forwardRef<HTMLFieldSetElement, DateRangeFieldProps>(
  function DateRangeField(
    {
      value,
      onValueChange,
      presets,
      clearLabel,
      startLabel = 'Start date',
      endLabel = 'End date',
      startPickerLabel,
      endPickerLabel,
      startName,
      endName,
      orderError = 'Choose an end date on or after the start date.',
      dayCount,
      rangeConflict,
      previewDayLimits,
      minDays,
      minDaysError = `Choose at least ${minDays} calendar days, including both dates.`,
      maxDays,
      maxDaysError = maxDays === 1
        ? 'Choose the same start and end date.'
        : `Choose up to ${maxDays} calendar days, including both dates.`,
      required,
      readOnly,
      min,
      max,
      isDateDisabled,
      validationMessages,
      closeLabel,
      todayLabel,
      disabledReason,
      dayMarker,
      showEventList,
      weekStartsOn,
      showWeekNumbers,
      checkInteriorDates,
      disabledDateError = defaultDisabledDateError,
      className,
      ...group
    },
    ref,
  ) {
    const messageId = useId();
    const rules = { min, max, minDays, maxDays, isDateDisabled, checkInteriorDates };
    const { issue, days, disabledDate } = getRangeDetails(value, rules);
    const pending = Boolean(value.start) !== Boolean(value.end);
    const ariaDisabled = group['aria-disabled'];
    const limitMessages = { tooShort: minDaysError, tooLong: maxDaysError };
    const fieldProps = {
      getRange: () => (issue ? undefined : value),
      getRangePreview(date: string) {
        if (!pending) return;
        const range = { start: value.start || date, end: value.end || date };
        const details = getRangeDetails(range, rules);
        if (!details.issue) return range;
        if (previewDayLimits && (details.issue === 'tooShort' || details.issue === 'tooLong')) {
          return { ...range, limit: details.issue } as const;
        }
        if (details.disabledDate) return { disabledDate: details.disabledDate };
      },
      rangeLimitMessages:
        pending && previewDayLimits && (isDayLimit(minDays) || isDayLimit(maxDays))
          ? limitMessages
          : undefined,
      rangeConflict: pending && checkInteriorDates && isDateDisabled ? rangeConflict : undefined,
      dayCount: value.start || value.end ? dayCount : undefined,
      form: group.form,
      lang: group.lang,
      'aria-disabled': ariaDisabled,
      min,
      max,
      required,
      readOnly,
      isDateDisabled,
      validationMessages,
      closeLabel,
      todayLabel,
      disabledReason,
      dayMarker,
      showEventList,
      weekStartsOn,
      showWeekNumbers,
    };
    let error = '';
    if (issue === 'order') error = orderError;
    if (issue === 'tooShort' || issue === 'tooLong') error = limitMessages[issue];
    if (disabledDate) {
      if (typeof disabledDateError === 'string') {
        error = disabledDateError;
      } else {
        const reason = disabledReason?.(disabledDate)?.trim() || undefined;
        error = disabledDateError(disabledDate, reason).trim() || defaultDisabledDateError;
      }
    }
    const { error: fieldError } = getDateLimits(
      { min, max },
      isDateDisabled,
      validationMessages,
      disabledReason,
    );
    const endError = fieldError(value.end);
    const format = typeof dayCount === 'function' ? dayCount : formatDayCount;
    const message = dayCount && days !== undefined ? format(days, false) : endError ? '' : error;

    return (
      <FormGroup {...group} ref={ref} className={classes('s2g-date-range-field', className)}>
        <RangeActions
          className="s2g-date-range-presets"
          clearLabel={clearLabel}
          presets={presets}
          readOnly={readOnly || ariaDisabled === true || ariaDisabled === 'true'}
          value={value}
          onValueChange={onValueChange}
          isEqual={(left, right) => left === right}
          isAvailable={(range) => getRangeDetails(range, rules).issue === undefined}
        />
        <div className="s2g-date-range-inputs">
          <FormField label={startLabel} error={fieldError(value.start)}>
            <DateField
              name={startName}
              pickerLabel={startPickerLabel}
              {...fieldProps}
              getEmptyFocusDate={() => value.end}
              value={value.start}
              onChange={(event) => onValueChange({ ...value, start: event.currentTarget.value })}
            />
          </FormField>
          <FormField label={endLabel} error={endError}>
            <DateField
              name={endName}
              pickerLabel={endPickerLabel}
              {...fieldProps}
              getEmptyFocusDate={() => value.start}
              value={value.end}
              onChange={(event) => onValueChange({ ...value, end: event.currentTarget.value })}
              aria-invalid={error ? true : undefined}
              aria-describedby={message ? messageId : undefined}
              validationError={error}
            />
          </FormField>
        </div>
        <div
          className={error ? 's2g-form-field-error' : 's2g-form-field-hint'}
          id={messageId}
          aria-live="polite"
          aria-atomic="true"
        >
          {message}
        </div>
      </FormGroup>
    );
  },
);
