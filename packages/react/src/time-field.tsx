import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import {
  commitTime,
  connectTimeField,
  isSameTime,
  isTimeAvailable,
  validateTime,
} from '@slop2gether/theme/components/time-field.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Stack } from './stack.js';

export type TimePreset = { label: string; value: string };

export type TimeFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'list' | 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'
> & {
  pickerLabel?: string;
  presets?: readonly TimePreset[];
  validationError?: string;
  disabledTimes?: readonly string[];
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

function useTimeField(field: TimeFieldProps) {
  const { presets, pickerLabel = 'Choose time', validationError, disabledTimes, ...props } = field;
  const exclusions = disabledTimes?.join(' ');
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [initial] = useState(props.value);
  const [draft, setDraft] = useState(props.defaultValue ?? '');
  const track = props.value == null && Boolean(presets?.length);
  const { form, min, max, step, value, defaultValue, readOnly, disabled } = props;
  useEffect(() => {
    const picker = panel.current!;
    if (picker.matches(':popover-open')) picker.hidePopover();
    return connectTimeField(input.current!, trigger.current!, picker, track ? setDraft : undefined);
  }, [form, min, max, step, defaultValue, readOnly, disabled, exclusions, track]);
  useEffect(() => validateTime(input.current!), [value, validationError]);

  function choose(value: string) {
    if (panel.current!.matches(':popover-open')) panel.current!.hidePopover();
    commitTime(input.current!, value);
  }
  const inputProps = {
    ...props,
    'data-s2g-disabled-times': exclusions,
    'data-s2g-time-error': validationError || undefined,
    'data-s2g-step-base': initial,
  };
  const presetProps = { field, current: value ?? draft, stepBase: initial ?? defaultValue, choose };
  return { input, panel, trigger, inputProps, pickerLabel, presetProps };
}

function TimePresets({
  field,
  current,
  stepBase,
  choose,
}: {
  field: TimeFieldProps;
  current: string;
  stepBase?: string;
  choose: (value: string) => void;
}) {
  const { presets, min, max, step, disabledTimes, disabled, readOnly } = field;
  if (!presets?.length) return null;
  const selected = presets.findIndex(({ value }) => isSameTime(value, current));
  const rules = { min, max, step, stepBase, disabledTimes };

  return (
    <Stack className="s2g-time-presets" direction="row" gap="small">
      {presets.map(({ label, value }, index) => {
        const available = isTimeAvailable(value, rules);
        const active = available && selected === index;
        return (
          <Button
            key={label}
            disabled={disabled || readOnly || !available}
            aria-current={active || undefined}
            variant={active ? 'primary' : 'secondary'}
            onClick={() => choose(value)}
          >
            {label}
          </Button>
        );
      })}
    </Stack>
  );
}

export const TimeField = forwardRef<HTMLInputElement, TimeFieldProps>(
  function TimeField(field, ref) {
    const id = useId();
    const { input, panel, trigger, inputProps, pickerLabel, presetProps } = useTimeField(field);
    useImperativeHandle(ref, () => input.current!, []);

    return (
      <div className="s2g-time-control">
        <input
          placeholder="HH:MM"
          autoComplete="off"
          {...inputProps}
          ref={input}
          type="text"
          dir="ltr"
          className={classes('s2g-text-field s2g-time-field', field.className)}
        />
        <Button
          ref={trigger}
          id={id + '-trigger'}
          aria-label={pickerLabel}
          title={pickerLabel}
          popoverTarget={id}
          disabled={field.disabled || field.readOnly}
        >
          <ClockIcon />
        </Button>
        <div
          ref={panel}
          className="s2g-popover s2g-time-picker"
          id={id}
          role="group"
          aria-labelledby={id + '-trigger'}
          popover="auto"
        />
        <TimePresets {...presetProps} />
      </div>
    );
  },
);
