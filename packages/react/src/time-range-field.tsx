import { forwardRef, useId, useState, type ReactNode } from 'react';
import { formatDuration } from '@slop2gether/theme/components/duration.mjs';
import { getTimeRangeDetails, isSameTime } from '@slop2gether/theme/components/time-field.mjs';
import { Button } from './button.js';
import { classes } from './control.js';
import { FormField } from './form-field.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { Stack } from './stack.js';
import { TimeField, type TimeFieldProps } from './time-field.js';

export type TimeRange = { start: string; end: string };

export type TimeRangePreset = TimeRange & { label: string };

export type TimeRangeFieldProps = Omit<FormGroupProps, 'children' | 'error'> &
  Pick<TimeFieldProps, 'min' | 'max' | 'step' | 'disabledTimes' | 'required' | 'readOnly'> & {
    value: TimeRange;
    onValueChange: (range: TimeRange) => void;
    presets?: readonly TimeRangePreset[];
    startLabel?: ReactNode;
    endLabel?: ReactNode;
    startPickerLabel?: string;
    endPickerLabel?: string;
    startName?: string;
    endName?: string;
    allowOvernight?: boolean;
    checkInteriorTimes?: boolean;
    disabledTimeError?: string;
    minMinutes?: number;
    minMinutesError?: string;
    maxMinutes?: number;
    maxMinutesError?: string;
    orderError?: string;
    overnightHint?: string;
    duration?: boolean | ((milliseconds: number) => string);
  };

function durationLabel(milliseconds: number) {
  if (!milliseconds) return 'Duration: 0 min';
  const seconds = Math.floor(milliseconds / 1000);
  const remainder = milliseconds % 1000;
  const label = seconds && formatDuration(seconds, { locale: 'en' }).label;
  return ['Duration:', label, remainder && `${remainder} ms`].filter(Boolean).join(' ');
}

function RangePresets({
  presets,
  readOnly,
  value,
  onValueChange,
  isAvailable,
}: Pick<TimeRangeFieldProps, 'presets' | 'readOnly' | 'value' | 'onValueChange'> & {
  isAvailable: (range: TimeRange) => boolean;
}) {
  if (!presets?.length) return null;
  const current = presets.findIndex(
    ({ start, end }) => isSameTime(start, value.start) && isSameTime(end, value.end),
  );

  return (
    <Stack className="s2g-time-range-presets" direction="row" gap="small">
      {presets.map(({ label, start, end }, index) => {
        const disabled = !isAvailable({ start, end });
        const active = !disabled && current === index;

        return (
          <Button
            key={label}
            disabled={readOnly || disabled}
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

export const TimeRangeField = forwardRef<HTMLFieldSetElement, TimeRangeFieldProps>(
  function TimeRangeField(
    {
      value,
      onValueChange,
      presets,
      startLabel = 'Start time',
      endLabel = 'End time',
      startPickerLabel = 'Choose start time',
      endPickerLabel = 'Choose end time',
      startName,
      endName,
      allowOvernight = false,
      checkInteriorTimes,
      disabledTimeError = 'Choose a range without unavailable times.',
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
      className,
      ...group
    },
    ref,
  ) {
    const messageId = useId();
    const fieldProps = { form: group.form, min, max, step, disabledTimes, required, readOnly };
    const [stepBase] = useState(value);
    const rules = {
      ...fieldProps,
      stepBase,
      allowOvernight,
      checkInteriorTimes,
      minMinutes,
      maxMinutes,
    };
    const { state, durationMs } = getTimeRangeDetails({ ...value, ...rules });
    let error = '';
    if (state === 'orderError') error = orderError;
    if (state === 'tooShort') error = minMinutesError;
    if (state === 'tooLong') error = maxMinutesError;
    if (state === 'disabledTime') error = disabledTimeError;
    const format = typeof duration === 'function' ? duration : durationLabel;
    const hint = state === 'overnight' ? overnightHint : '';
    const label = duration && durationMs !== null ? format(durationMs) : '';
    const message = error || [hint, label].filter(Boolean).join(' ');

    return (
      <FormGroup {...group} ref={ref} className={classes('s2g-time-range-field', className)}>
        <RangePresets
          presets={presets}
          readOnly={readOnly}
          value={value}
          onValueChange={onValueChange}
          isAvailable={(range) => getTimeRangeDetails({ ...range, ...rules }).durationMs !== null}
        />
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
