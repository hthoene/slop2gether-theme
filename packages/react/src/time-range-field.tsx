'use client';

import { forwardRef, useId, useState, type ReactNode } from 'react';
import { formatDuration } from '@slop2gether/theme/components/duration.mjs';
import {
  getTimeRangeDetails,
  getTimeRangeSuggestion,
  isSameTime,
} from '@slop2gether/theme/components/time-field.mjs';
import { classes, isTextReadOnly } from './control.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { RangeActions } from './range-actions.js';
import { useFieldFormat } from './field-format.js';
import { TimeField, useTimeError, type TimeFieldProps } from './time-field.js';
import { useLocale, useTexts } from './language.js';

const defaultErrorTexts = 'Choose a range without unavailable times.';

export const timeRangeFieldTexts = {
  startLabel: 'Start time',
  endLabel: 'End time',
  startPickerLabel: 'Choose start time',
  endPickerLabel: 'Choose end time',
  disabledTimeError: defaultErrorTexts as string | RangeConflict,
  minMinutesError: (minutes: number) =>
    minutes === 1
      ? 'Choose a range of at least 1 minute.'
      : `Choose a range of at least ${minutes} minutes.`,
  maxMinutesError: (minutes: number) =>
    minutes === 1
      ? 'Choose a range of 1 minute or less.'
      : `Choose a range of ${minutes} minutes or less.`,
  duration: (duration: string) => `Duration: ${duration}`,
  orderError: 'Choose an end time at or after the start time.',
  overnightHint: 'Ends the next day.',
};

export type TimeRange = { start: string; end: string };

export type TimeRangePreset = TimeRange & { label: string; disabledReason?: string };

type RangeConflict = (time: string, reason: string | undefined, shown: string) => string;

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
    | 'format'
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

function durationLabel(milliseconds: number, locale: string) {
  const unit = (value: number, unit: string) =>
    new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short' }).format(value);
  if (!milliseconds) return unit(0, 'minute');
  const seconds = Math.floor(milliseconds / 1000);
  const remainder = milliseconds % 1000;
  const label = seconds && formatDuration(seconds, { locale }).label;
  return [label, remainder && unit(remainder, 'millisecond')].filter(Boolean).join(' ');
}

export const TimeRangeField = forwardRef<HTMLFieldSetElement, TimeRangeFieldProps>(
  function TimeRangeField(
    {
      value,
      onValueChange,
      presets,
      clearLabel,
      startLabel,
      endLabel,
      startPickerLabel,
      endPickerLabel,
      startName,
      endName,
      allowOvernight = false,
      checkInteriorTimes,
      rangeConflict,
      previewMinuteLimits,
      disabledTimeError,
      minMinutes,
      minMinutesError,
      maxMinutes,
      maxMinutesError,
      orderError,
      overnightHint,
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
      format,
      className,
      ...group
    },
    ref,
  ) {
    const texts = useTexts('TimeRangeField', timeRangeFieldTexts, {
      startLabel,
      endLabel,
      startPickerLabel,
      endPickerLabel,
      disabledTimeError,
      orderError,
      overnightHint,
    });
    const { show } = useFieldFormat('time', group.lang, format);
    const locale = useLocale(group.lang) ?? 'en';
    const messageId = useId();
    const limits = { min, max, step, disabledTimes };
    const fieldProps = {
      ...limits,
      form: group.form,
      lang: group.lang,
      format,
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
      disabledReason: typeof texts.disabledTimeError === 'function' ? disabledReason : undefined,
    });
    const { state, disabledTime } = details;
    const getEmptyPickerTime = () => getTimeRangeSuggestion(range);
    function limitError(state: typeof details.state) {
      if (state === 'tooShort') return minMinutesError ?? texts.minMinutesError(minMinutes!);
      if (state === 'tooLong') return maxMinutesError ?? texts.maxMinutesError(maxMinutes!);
      return '';
    }
    let error = limitError(state);
    if (state === 'orderError') error = texts.orderError;
    if (disabledTime) {
      error =
        typeof texts.disabledTimeError === 'string'
          ? texts.disabledTimeError
          : texts
              .disabledTimeError(disabledTime, details.disabledReason, show(disabledTime))
              .trim() || defaultErrorTexts;
    }
    function describe({ state, durationMs }: typeof details) {
      const format =
        typeof duration === 'function'
          ? duration
          : (length: number) => texts.duration(durationLabel(length, locale));
      const hint = state === 'overnight' ? texts.overnightHint : '';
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
          const { disabledTime, disabledReason } = proposal;
          return conflict(disabledTime, disabledReason, show(disabledTime)).trim();
        }
        if (proposal.durationMs === null) return showLimits ? limitError(proposal.state) : '';
        return duration ? describe(proposal) : '';
      };
    }
    const startError = useTimeError({ ...fieldProps, stepBase: stepBase.start })(value.start);
    const endError = useTimeError({ ...fieldProps, stepBase: stepBase.end })(value.end);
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
          <FormField label={texts.startLabel} error={startError}>
            <TimeField
              {...fieldProps}
              getEmptyPickerTime={getEmptyPickerTime}
              getPickerPreview={preview('start')}
              name={startName}
              pickerLabel={texts.startPickerLabel}
              value={value.start}
              onChange={(event) => onValueChange({ ...value, start: event.currentTarget.value })}
            />
          </FormField>
          <FormField label={texts.endLabel} error={endError}>
            <TimeField
              {...fieldProps}
              getEmptyPickerTime={getEmptyPickerTime}
              getPickerPreview={preview('end')}
              name={endName}
              pickerLabel={texts.endPickerLabel}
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
