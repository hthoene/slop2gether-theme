import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  connectDateField,
  getDateLimits,
  selectDate,
  validateDateField,
  type DateFieldCalendarOptions,
} from '@slop2gether/theme/components/date-field.mjs';
import { classes, type ControlProps } from './control.js';
import { FieldActions } from './field-actions.js';

export type { DateValidationMessages } from '@slop2gether/theme/components/date-field.mjs';

export type DatePreset = { label: string; date: string; disabledReason?: string };

export type DateFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'list'
> &
  DateFieldCalendarOptions & {
    value?: string;
    defaultValue?: string;
    clearLabel?: string;
    presets?: readonly DatePreset[];
    min?: string;
    max?: string;
    isDateDisabled?: (date: string) => boolean;
    pickerLabel?: string;
    validationError?: string;
  };

type DateInputRef = { readonly current: HTMLInputElement | null };

function useDateValue(input: DateInputRef, { value, defaultValue, form }: DateFieldProps) {
  const [draft, setDraft] = useState(defaultValue);
  useEffect(() => {
    if (value !== undefined) return;
    const control = input.current!;
    const owner = control.form;
    const update = () => setDraft(control.value);
    const reset = () => queueMicrotask(update);
    update();
    control.addEventListener('input', update);
    owner?.addEventListener('reset', reset);
    return () => {
      control.removeEventListener('input', update);
      owner?.removeEventListener('reset', reset);
    };
  }, [input, value, form]);

  return value ?? draft;
}

function isReadOnly(field: DateFieldProps) {
  return field.readOnly || field['aria-disabled'] === true || field['aria-disabled'] === 'true';
}

function DateActions({ input, field }: { input: DateInputRef; field: DateFieldProps }) {
  const { value, defaultValue, min, max, step, isDateDisabled, disabled } = field;
  const selected = useDateValue(input, field);
  const { error } = getDateLimits(
    { min, max, step, defaultValue: value ?? defaultValue },
    isDateDisabled,
  );
  return (
    <FieldActions
      className="s2g-date-presets"
      presets={field.presets?.map(({ date, ...preset }) => ({ ...preset, value: date }))}
      clearLabel={field.clearLabel}
      onClear={selected ? () => selectDate(input.current!, '') : undefined}
      disabled={disabled || isReadOnly(field)}
      value={selected ?? ''}
      onValueChange={(date) => selectDate(input.current!, date)}
      isAvailable={(date) => Boolean(date) && !error(date)}
    />
  );
}

export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(
  function DateField(field, ref) {
    const {
      className,
      isDateDisabled,
      pickerLabel,
      validationError,
      getEmptyFocusDate,
      getRange,
      getRangePreview,
      rangeConflict,
      rangeLimitMessages,
      dayCount,
      validationMessages,
      presets,
      clearLabel,
      closeLabel,
      todayLabel,
      disabledReason,
      dayMarker,
      showEventList,
      weekStartsOn,
      showWeekNumbers,
      ...props
    } = field;
    const input = useRef<HTMLInputElement>(null);
    const previewEnabled = !!getRangePreview;
    const options = {
      getEmptyFocusDate,
      getRange,
      getRangePreview,
      rangeConflict,
      rangeLimitMessages,
      dayCount,
      validationMessages,
      isDateDisabled,
      disabledReason,
      dayMarker,
    };
    const calendar = useRef(options);
    useImperativeHandle(ref, () => input.current!, []);
    // Reads the latest props, so inline callbacks and objects never close an open calendar.
    const isBlocked = (date: string) => calendar.current.isDateDisabled?.(date) ?? false;
    useEffect(
      () =>
        connectDateField(input.current!, pickerLabel, isBlocked, {
          getEmptyFocusDate: () => calendar.current.getEmptyFocusDate?.(),
          getRange: () => calendar.current.getRange?.(),
          getRangePreview: previewEnabled
            ? (date) => calendar.current.getRangePreview?.(date)
            : undefined,
          get rangeConflict() {
            return calendar.current.rangeConflict;
          },
          get rangeLimitMessages() {
            return calendar.current.rangeLimitMessages;
          },
          get dayCount() {
            return calendar.current.dayCount;
          },
          get validationMessages() {
            return calendar.current.validationMessages;
          },
          get disabledReason() {
            return calendar.current.disabledReason;
          },
          get dayMarker() {
            return calendar.current.dayMarker;
          },
          closeLabel,
          todayLabel,
          showEventList,
          weekStartsOn,
          showWeekNumbers,
        }),
      [
        pickerLabel,
        previewEnabled,
        closeLabel,
        props.lang,
        props.form,
        todayLabel,
        showEventList,
        weekStartsOn,
        showWeekNumbers,
      ],
    );
    useEffect(() => {
      calendar.current = options;
      validateDateField(input.current!);
    });

    return (
      <div className="s2g-date-control">
        <input
          placeholder="YYYY-MM-DD"
          autoComplete="off"
          {...props}
          readOnly={isReadOnly(field)}
          ref={input}
          type="text"
          data-s2g-date-error={validationError || undefined}
          className={classes('s2g-text-field s2g-date-field', className)}
        />
        {presets?.length || clearLabel?.trim() ? <DateActions input={input} field={field} /> : null}
      </div>
    );
  },
);
