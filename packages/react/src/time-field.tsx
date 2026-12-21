import { forwardRef, useEffect, useId, useImperativeHandle, useRef } from 'react';
import { connectTimeField, validateTime } from '@slop2gether/theme/components/time-field.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

export type TimeFieldProps = Omit<
  ControlProps<'input'>,
  'children' | 'list' | 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'
> & {
  pickerLabel?: string;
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

function useTimeField(props: TimeFieldProps, disabledTimes?: string) {
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const initial = useRef(props.value);
  const { form, min, max, step, value, defaultValue, readOnly, disabled } = props;
  useEffect(() => {
    const picker = panel.current!;
    if (picker.matches(':popover-open')) picker.hidePopover();
    return connectTimeField(input.current!, trigger.current!, picker);
  }, [form, min, max, step, defaultValue, readOnly, disabled, disabledTimes]);
  useEffect(() => validateTime(input.current!), [value, props.validationError]);

  return { input, panel, trigger, initial };
}

export const TimeField = forwardRef<HTMLInputElement, TimeFieldProps>(
  function TimeField(field, ref) {
    const {
      className,
      pickerLabel = 'Choose time',
      validationError,
      disabledTimes,
      ...props
    } = field;
    const exclusions = disabledTimes?.join(' ');
    const id = useId();
    const { input, panel, trigger, initial } = useTimeField(field, exclusions);
    useImperativeHandle(ref, () => input.current!, []);

    return (
      <div className="s2g-time-control">
        <input
          placeholder="HH:MM"
          autoComplete="off"
          {...props}
          ref={input}
          data-s2g-disabled-times={exclusions}
          data-s2g-time-error={validationError || undefined}
          data-s2g-step-base={initial.current}
          type="text"
          dir="ltr"
          className={classes('s2g-text-field s2g-time-field', className)}
        />
        <Button
          ref={trigger}
          id={id + '-trigger'}
          aria-label={pickerLabel}
          title={pickerLabel}
          popoverTarget={id}
          disabled={props.disabled || props.readOnly}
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
      </div>
    );
  },
);
