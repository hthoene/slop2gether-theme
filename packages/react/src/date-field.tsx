'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  connectDateField,
  dateFieldTexts as themeTexts,
  getDateLimits,
  selectDate,
  validateDateField,
  type DateFieldCalendarOptions,
  type DateValidationMessages,
} from '@slop2gether/theme/components/date-field.mjs';
import { calendarTexts } from './calendar.js';
import { classes, type ControlProps } from './control.js';
import { FieldActions } from './field-actions.js';
import { useFieldFormat, useFormattedInput } from './field-format.js';
import { useLocale, useTexts } from './language.js';

export const dateFieldTexts = { ...themeTexts };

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
    /** Own notation such as `DD/MM/YYYY`. Values stay `YYYY-MM-DD`. */
    format?: string;
    validationError?: string;
  };

export type DateRules = Pick<
  DateFieldProps,
  | 'min'
  | 'max'
  | 'step'
  | 'defaultValue'
  | 'isDateDisabled'
  | 'disabledReason'
  | 'validationMessages'
  | 'lang'
  | 'format'
>;

function dateMessages(texts: typeof dateFieldTexts, own: DateValidationMessages = {}) {
  return {
    invalidFormat: own.invalidFormat || texts.invalidFormat,
    min: (min, shown) => own.min?.(min, shown)?.trim() || texts.min(shown),
    max: (max, shown) => own.max?.(max, shown)?.trim() || texts.max(shown),
    step: (days, base, shown) => own.step?.(days, base, shown)?.trim() || texts.step(days, shown),
    unavailable: own.unavailable?.trim() || texts.unavailable,
  } satisfies DateValidationMessages;
}

/** The limits and messages of a DateField, for an error next to it. */
export function useDateLimits(rules: DateRules = {}) {
  const { isDateDisabled, disabledReason, validationMessages, lang, ...limits } = rules;
  const messages = dateMessages(useTexts('DateField', dateFieldTexts), validationMessages);
  const format = useFieldFormat('date', lang, rules.format);
  return getDateLimits({ ...limits, format }, isDateDisabled, messages, disabledReason);
}

type DateInputRef = { readonly current: HTMLInputElement | null };

function useDateValue(input: DateInputRef, { value, defaultValue, form }: DateFieldProps) {
  const [draft, setDraft] = useState(defaultValue);
  useEffect(() => {
    if (value !== undefined) return;
    const control = input.current!;
    const owner = control.form;
    const update = () => setDraft(control.value);
    const reset = () => setTimeout(update);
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
      format: ownFormat,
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
    const texts = useTexts('DateField', dateFieldTexts, { closeLabel });
    const { dayCount: formatDays, weekHeading } = useTexts('Calendar', calendarTexts);
    const label = pickerLabel ?? texts.pickerLabel;
    const lang = useLocale(props.lang);
    const format = useFieldFormat('date', props.lang, ownFormat);
    const input = useRef<HTMLInputElement>(null);
    const previewEnabled = !!getRangePreview;
    const options = {
      getEmptyFocusDate,
      getRange,
      getRangePreview,
      rangeConflict,
      rangeLimitMessages,
      dayCount: dayCount === true ? formatDays : dayCount,
      validationMessages: dateMessages(texts, validationMessages),
      isDateDisabled,
      disabledReason,
      dayMarker,
    };
    const calendar = useRef(options);
    useImperativeHandle(ref, () => input.current!, []);
    useFormattedInput(input, format, props);
    // Reads the latest props, so inline callbacks and objects never close an open calendar.
    const isBlocked = (date: string) => calendar.current.isDateDisabled?.(date) ?? false;
    useEffect(
      () =>
        connectDateField(input.current!, label, isBlocked, {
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
          closeLabel: texts.closeLabel,
          weekHeading,
          todayLabel,
          showEventList,
          weekStartsOn,
          showWeekNumbers,
        }),
      [
        label,
        previewEnabled,
        texts.closeLabel,
        weekHeading,
        lang,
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
          suppressHydrationWarning
          placeholder={format.placeholder}
          autoComplete="off"
          {...props}
          lang={lang}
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
