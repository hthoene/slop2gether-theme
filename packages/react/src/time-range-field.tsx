import { forwardRef, useId, useState, type ReactNode } from 'react';
import { formatDuration } from '@slop2gether/theme/components/duration.mjs';
import {
  getTimeError,
  getTimeRangeDetails,
  getTimeRangeSuggestion,
  isSameTime,
} from '@slop2gether/theme/components/time-field.mjs';
import { classes, isTextReadOnly } from './control.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { RangeActions } from './range-actions.js';
import { TimeField, type TimeFieldProps } from './time-field.js';

export type TimeRange = { start: string; end: string };

export type TimeRangePreset = TimeRange & { label: string; disabledReason?: string };

type RangeConflict = (time: string, reason: string | undefined) => string;

export type TimeRangeFieldProps = Omit<FormGroupProps, 'children' | 'error'> &
  Pick<
    TimeFieldProps,
    | 'min'
    | 'max'
    | 'step'
    | 'disabledTimes'
    | 'disabledReason'
    | 'pickerLabels'
    | 'validationMessages'
    | 'required'
    | 'readOnly'
  > & {
    value: TimeRange;
    onValueChange: (range: TimeRange) => void;
    presets?: readonly TimeRangePreset[];
    clearLabel?: string;
    startLabel?: ReactNode;
    endLabel?: ReactNode;
    startPickerLabel?: string;
    endPickerLabel?: string;
    startName?: string;
    endName?: string;
    allowOvernight?: boolean;
    checkInteriorTimes?: boolean;
    disabledTimeError?: string | RangeConflict;
    rangeConflict?: RangeConflict;
    previewMinuteLimits?: boolean;
    minMinutes?: number;
    minMinutesError?: string;
    maxMinutes?: number;
    maxMinutesError?: string;
    orderError?: string;
    overnightHint?: string;
    duration?: boolean | ((milliseconds: number) => string);
  };

const defaultDisabledTimeError = 'Choose a range without unavailable times.';

function durationLabel(milliseconds: number) {
  if (!milliseconds) return 'Duration: 0 min';
  const seconds = Math.floor(milliseconds / 1000);
  const remainder = milliseconds % 1000;
  const label = seconds && formatDuration(seconds, { locale: 'en' }).label;
  return ['Duration:', label, remainder && `${remainder} ms`].filter(Boolean).join(' ');
}

export const TimeRangeField = forwardRef<HTMLFieldSetElement, TimeRangeFieldProps>(
  function TimeRangeField(
    {
      value,
      onValueChange,
      presets,
      clearLabel,
      startLabel = 'Start time',
      endLabel = 'End time',
      startPickerLabel = 'Choose start time',
      endPickerLabel = 'Choose end time',
      startName,
      endName,
      allowOvernight = false,
      checkInteriorTimes,
      rangeConflict,
      previewMinuteLimits,
      disabledTimeError = defaultDisabledTimeError,
      minMinutes,
      minMinutesError = `Choose a range of at least ${minMinutes} ${minMinutes === 1 ? 'minute' : 'minutes'}.`,
      maxMinutes,
      maxMinutesError = `Choose a range of ${maxMinutes} ${maxMinutes === 1 ? 'minute' : 'minutes'} or less.`,
      orderError = 'Choose an end time at or after the start time.',
      overnightHint = 'Ends the next day.',
      duration,
      required,
      readOnly,
      min,
      max,
      step,
      disabledTimes,
      disabledReason,
      pickerLabels,
      validationMessages,
      className,
      ...group
    },
    ref,
  ) {
    const messageId = useId();
    const limits = { min, max, step, disabledTimes };
    const fieldProps = {
      ...limits,
      form: group.form,
      'aria-disabled': group['aria-disabled'],
      disabledReason,
      required,
      readOnly,
      pickerLabels,
      validationMessages,
    };
    const [stepBase] = useState(value);
    const rules = {
      ...limits,
      stepBase,
      allowOvernight,
      checkInteriorTimes,
      minMinutes,
      maxMinutes,
    };
    const range = { ...value, ...rules };
    const details = getTimeRangeDetails({
      ...range,
      disabledReason: typeof disabledTimeError === 'function' ? disabledReason : undefined,
    });
    const { state, disabledTime } = details;
    const getEmptyPickerTime = () => getTimeRangeSuggestion(range);
    function limitError(state: typeof details.state) {
      if (state === 'tooShort') return minMinutesError;
      if (state === 'tooLong') return maxMinutesError;
      return '';
    }
    let error = limitError(state);
    if (state === 'orderError') error = orderError;
    if (disabledTime) {
      error =
        typeof disabledTimeError === 'string'
          ? disabledTimeError
          : disabledTimeError(disabledTime, details.disabledReason).trim() ||
            defaultDisabledTimeError;
    }
    function describe({ state, durationMs }: typeof details) {
      const format = typeof duration === 'function' ? duration : durationLabel;
      const hint = state === 'overnight' ? overnightHint : '';
      const label = duration && durationMs !== null ? format(durationMs) : '';
      return [hint, label].filter(Boolean).join(' ');
    }
    function preview(endpoint: keyof TimeRange) {
      const conflict = checkInteriorTimes && disabledTimes?.length ? rangeConflict : undefined;
      const showLimits =
        previewMinuteLimits && (minMinutes !== undefined || maxMinutes !== undefined);
      if (!duration && !conflict && !showLimits) return;
      return (time: string) => {
        const proposal = getTimeRangeDetails({
          ...range,
          [endpoint]: time,
          disabledReason: conflict ? disabledReason : undefined,
        });
        if (proposal.disabledTime && conflict) {
          return conflict(proposal.disabledTime, proposal.disabledReason).trim();
        }
        if (proposal.durationMs === null) return showLimits ? limitError(proposal.state) : '';
        return duration ? describe(proposal) : '';
      };
    }
    function fieldError(key: keyof TimeRange) {
      return getTimeError(
        value[key],
        { ...fieldProps, stepBase: stepBase[key] },
        validationMessages,
      );
    }
    const endError = fieldError('end');
    const message = endError ? '' : error || describe(details);

    return (
      <FormGroup {...group} ref={ref} className={classes('s2g-time-range-field', className)}>
        <RangeActions
          className="s2g-time-range-presets"
          clearLabel={clearLabel}
          presets={presets}
          readOnly={isTextReadOnly(fieldProps)}
          value={value}
          onValueChange={onValueChange}
          isEqual={isSameTime}
          isAvailable={(range) => getTimeRangeDetails({ ...range, ...rules }).durationMs !== null}
        />
        <div className="s2g-time-range-inputs">
          <FormField label={startLabel} error={fieldError('start')}>
            <TimeField
              {...fieldProps}
              getEmptyPickerTime={getEmptyPickerTime}
              getPickerPreview={preview('start')}
              name={startName}
              pickerLabel={startPickerLabel}
              value={value.start}
              onChange={(event) => onValueChange({ ...value, start: event.currentTarget.value })}
            />
          </FormField>
          <FormField label={endLabel} error={endError}>
            <TimeField
              {...fieldProps}
              getEmptyPickerTime={getEmptyPickerTime}
              getPickerPreview={preview('end')}
              name={endName}
              pickerLabel={endPickerLabel}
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
