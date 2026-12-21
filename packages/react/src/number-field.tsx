import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Button } from './button.js';
import { TextField, type TextFieldProps } from './text-field.js';

export type NumberFieldProps = Omit<
  TextFieldProps,
  'characterCount' | 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'
> & {
  min?: number;
  max?: number;
  step?: number;
  value?: string | number;
  defaultValue?: string | number;
  decreaseLabel?: string;
  increaseLabel?: string;
};

function adjust(input: HTMLInputElement, direction: 'stepDown' | 'stepUp') {
  if (input.readOnly || input.matches(':disabled')) return;
  const previous = input.value;
  input[direction]();
  if (input.value !== previous) input.dispatchEvent(new Event('input', { bubbles: true }));
}

function useNumberInput({ value, defaultValue, form }: NumberFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(defaultValue ?? '');
  const controlled = value != null;

  useEffect(() => {
    if (controlled) return;
    const field = input.current!;
    const owner = field.form;
    const update = () => setDraft(field.value);
    const reset = () => setTimeout(update, 0);
    update();
    field.addEventListener('input', update);
    owner?.addEventListener('reset', reset);
    return () => {
      field.removeEventListener('input', update);
      owner?.removeEventListener('reset', reset);
    };
  }, [controlled, form]);

  const raw = value ?? draft;
  return { input, current: raw === '' ? NaN : Number(raw) };
}

export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  { decreaseLabel = 'Decrease', increaseLabel = 'Increase', ...props },
  ref,
) {
  const { input, current } = useNumberInput(props);
  useImperativeHandle(ref, () => input.current!, []);
  const locked = props.disabled || props.readOnly;
  const atMin = props.min != null && current <= props.min;
  const atMax = props.max != null && current >= props.max;

  return (
    <div className="s2g-number-field">
      <TextField {...props} ref={input} type="number" />
      <div>
        <Button
          aria-label={decreaseLabel}
          aria-controls={props.id}
          disabled={locked}
          aria-disabled={atMin || undefined}
          onClick={() => !atMin && adjust(input.current!, 'stepDown')}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
            <path d="M3 8h10" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </Button>
        <Button
          aria-label={increaseLabel}
          aria-controls={props.id}
          disabled={locked}
          aria-disabled={atMax || undefined}
          onClick={() => !atMax && adjust(input.current!, 'stepUp')}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
            <path d="M3 8h10M8 3v10" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </Button>
      </div>
    </div>
  );
});
