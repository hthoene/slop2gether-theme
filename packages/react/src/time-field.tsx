'use client';

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import {
  commitTime,
  connectTimeField,
  isSameTime,
  isTimeAvailable,
  timeFieldTexts as themeTexts,
  validateTime,
  type TimePickerLabels as PickerText,
  type TimeValidationMessages,
} from '@slop2gether/theme/components/time-field.mjs';
import { Button } from './button.js';
import { classes, isTextReadOnly, type ControlProps } from './control.js';
import { FieldActions } from './field-actions.js';
import { useTexts } from './language.js';

export const timeFieldTexts = {
  ...themeTexts,
  pickerLabel: 'Choose time',
  placeholder: 'HH:MM',
};

export type { TimeValidationMessages } from '@slop2gether/theme/components/time-field.mjs';

export type TimePickerLabels = PickerText & Pick<ControlProps<'div'>, 'lang' | 'dir'>;

export type TimePreset = { label: string; value: string; disabledReason?: string };

export type TimeFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'list' | 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'
> & {
  pickerLabel?: string;
  pickerLabels?: TimePickerLabels;
  getEmptyPickerTime?: () => string | undefined;
  getPickerPreview?: (time: string) => string;
  clearLabel?: string;
  presets?: readonly TimePreset[];
  validationError?: string;
  validationMessages?: TimeValidationMessages;
  disabledTimes?: readonly string[];
  disabledReason?: (block: string) => string | undefined;
  min?: string;
  max?: string;
  step?: number | 'any';
  value?: string;
  defaultValue?: string;
};

function ClockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}

/** Keeps one object with the latest fields, so inline objects never reconnect an open picker. */
function useLatestFields<T extends object>(fields?: T) {
  const latest = useRef<Partial<T>>({});
  useEffect(() => {
    const target = latest.current;
    for (const key of Object.keys(target) as (keyof T)[]) delete target[key];
    Object.assign(target, fields);
  }, [fields]);
  return latest;
}

function useTimeField(field: TimeFieldProps) {
  const {
    presets,
    clearLabel,
    pickerLabel,
    pickerLabels,
    getEmptyPickerTime,
    getPickerPreview,
    validationError,
    validationMessages,
    disabledTimes,
    disabledReason,
    ...props
  } = field;
  const exclusions = disabledTimes?.join(' ');
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pickerCallbacks = useRef({ getEmptyPickerTime, getPickerPreview, disabledReason });
  const texts = useTexts('TimeField', timeFieldTexts, {
    ...pickerLabels,
    ...validationMessages,
    pickerLabel,
  });
  const labels = useLatestFields(texts);
  const hasPreview = Boolean(getPickerPreview);
  const hasReasons = Boolean(disabledReason);
  useEffect(() => {
    pickerCallbacks.current = { getEmptyPickerTime, getPickerPreview, disabledReason };
  }, [getEmptyPickerTime, getPickerPreview, disabledReason]);
  const [initial] = useState(props.value);
  const [draft, setDraft] = useState(props.defaultValue ?? '');
  const track = props.value == null && Boolean(presets?.length || clearLabel?.trim());
  const { form, min, max, step, value, defaultValue, disabled } = props;
  const readOnly = isTextReadOnly(props);
  useEffect(() => {
    const picker = panel.current!;
    if (picker.matches(':popover-open')) picker.hidePopover();
    return connectTimeField(
      input.current!,
      trigger.current!,
      picker,
      track ? setDraft : undefined,
      labels.current,
      labels.current,
      () => pickerCallbacks.current.getEmptyPickerTime?.(),
      hasPreview ? (time) => pickerCallbacks.current.getPickerPreview?.(time) ?? '' : undefined,
      hasReasons ? (block) => pickerCallbacks.current.disabledReason?.(block) : undefined,
    );
  }, [
    form,
    min,
    max,
    step,
    defaultValue,
    readOnly,
    disabled,
    exclusions,
    hasReasons,
    track,
    hasPreview,
    labels,
  ]);
  useEffect(() => validateTime(input.current!));

  function choose(value: string) {
    if (panel.current!.matches(':popover-open')) panel.current!.hidePopover();
    commitTime(input.current!, value);
  }
  const inputProps = {
    ...props,
    readOnly,
    'data-s2g-disabled-times': exclusions,
    'data-s2g-time-error': validationError || undefined,
    'data-s2g-step-base': initial,
  };
  const rules = { min, max, step, disabledTimes, stepBase: initial ?? defaultValue };
  const actions = (
    <FieldActions
      className="s2g-time-presets"
      presets={presets}
      clearLabel={clearLabel}
      onClear={(value ?? draft) ? () => choose('') : undefined}
      disabled={disabled || readOnly}
      value={value ?? draft}
      onValueChange={choose}
      isAvailable={(time) => isTimeAvailable(time, rules)}
      isEqual={isSameTime}
    />
  );
  return { input, panel, trigger, inputProps, texts, actions };
}

export const TimeField = forwardRef<HTMLInputElement, TimeFieldProps>(
  function TimeField(field, ref) {
    const id = useId();
    const { input, panel, trigger, inputProps, texts, actions } = useTimeField(field);
    useImperativeHandle(ref, () => input.current!, []);

    return (
      <div className="s2g-time-control">
        <input
          placeholder={texts.placeholder}
          autoComplete="off"
          {...inputProps}
          ref={input}
          type="text"
          dir="ltr"
          className={classes('s2g-text-field s2g-time-field', field.className)}
        />
        <Button
          ref={trigger}
          lang={field.pickerLabels?.lang}
          dir={field.pickerLabels?.dir}
          id={id + '-trigger'}
          aria-label={texts.pickerLabel}
          title={texts.pickerLabel}
          popoverTarget={id}
          disabled={inputProps.disabled || inputProps.readOnly}
        >
          <ClockIcon />
        </Button>
        <div
          ref={panel}
          lang={field.pickerLabels?.lang}
          dir={field.pickerLabels?.dir}
          className="s2g-popover s2g-time-picker"
          id={id}
          role="group"
          aria-labelledby={id + '-trigger'}
          popover="auto"
        />
        {actions}
      </div>
    );
  },
);
