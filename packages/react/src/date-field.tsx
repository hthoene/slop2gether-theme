import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  connectDateField,
  getDateLimits,
  selectDate,
  validateDateField,
  type DateFieldCalendarOptions,
} from '@slop2gether/theme/components/date-field.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Stack } from './stack.js';

export type DatePreset = { label: string; date: string };

export type DateFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'list'
> &
  DateFieldCalendarOptions & {
    value?: string;
    defaultValue?: string;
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

function DatePresets({
  input,
  presets,
  field,
}: {
  input: DateInputRef;
  presets: readonly DatePreset[];
  field: DateFieldProps;
}) {
  const { value, defaultValue, min, max, step, isDateDisabled, disabled, readOnly } = field;
  const selected = useDateValue(input, field);
  const { error } = getDateLimits(
    { min, max, step, defaultValue: value ?? defaultValue },
    isDateDisabled,
  );
  const current = presets.findIndex(({ date }) => date === selected);
  return (
    <Stack className="s2g-date-presets" direction="row" gap="small">
      {presets.map(({ label, date }, index) => {
        const unavailable = !date || Boolean(error(date));
        const active = !unavailable && current === index;
        return (
          <Button
            key={label}
            disabled={disabled || readOnly || unavailable}
            variant={active ? 'primary' : 'secondary'}
            aria-current={active || undefined}
            onClick={() => selectDate(input.current!, date)}
          >
            {label}
          </Button>
        );
      })}
    </Stack>
  );
}

export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(
  function DateField(field, ref) {
    const {
      className,
      isDateDisabled,
      pickerLabel,
      validationError,
      presets,
      todayLabel,
      dayMarker,
      weekStartsOn,
      showWeekNumbers,
      ...props
    } = field;
    const input = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => input.current!, []);
    useEffect(
      () =>
        connectDateField(input.current!, pickerLabel, isDateDisabled, {
          todayLabel,
          dayMarker,
          weekStartsOn,
          showWeekNumbers,
        }),
      [
        pickerLabel,
        props.form,
        isDateDisabled,
        todayLabel,
        dayMarker,
        weekStartsOn,
        showWeekNumbers,
      ],
    );
    useEffect(() => validateDateField(input.current!));

    return (
      <div className="s2g-date-control">
        <input
          placeholder="YYYY-MM-DD"
          autoComplete="off"
          {...props}
          ref={input}
          type="text"
          data-s2g-date-error={validationError || undefined}
          className={classes('s2g-text-field s2g-date-field', className)}
        />
        {presets?.length ? <DatePresets input={input} presets={presets} field={field} /> : null}
      </div>
    );
  },
);
