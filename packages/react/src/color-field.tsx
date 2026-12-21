import { forwardRef, useId, useState, type ChangeEvent, type FocusEvent } from 'react';
import { classes, type ControlProps } from './control.js';

export type ColorFieldProps = Pick<
  ControlProps<'input'>,
  'id' | 'name' | 'form' | 'disabled' | 'readOnly' | 'className' | 'style' | 'onBlur' | 'onFocus'
> & {
  label: string;
  value: string;
  onValueChange: (color: string) => void;
  pickerLabel?: string;
  hint?: string;
  formatError?: string;
};

function useHexDraft(value: string, onValueChange: ColorFieldProps['onValueChange']) {
  const [draft, setDraft] = useState<{ base: string; text: string; invalid: boolean }>();
  if (draft && draft.base !== value) setDraft(undefined);

  function change(text: string) {
    if (/^#[0-9a-f]{6}$/i.test(text)) {
      setDraft(undefined);
      onValueChange(text);
    } else {
      setDraft({ base: value, text, invalid: text !== '' && !/^#[0-9a-f]{0,5}$/i.test(text) });
    }
  }

  function validate() {
    if (draft) setDraft({ ...draft, invalid: true });
  }

  return { text: draft?.text ?? value, invalid: draft?.invalid, change, validate };
}

function useColorField({
  label,
  value,
  onValueChange,
  pickerLabel = 'Choose color',
  hint = 'Pick a color or type #RRGGBB.',
  formatError = 'Use # followed by six digits (0–9, A–F).',
  className,
  style,
  onBlur,
  ...props
}: ColorFieldProps) {
  const base = useId();
  const labelId = `${base}-label`;
  const messageId = `${base}-message`;
  const { text, invalid, change, validate } = useHexDraft(value, onValueChange);
  const onChange = (event: ChangeEvent<HTMLInputElement>) => change(event.currentTarget.value);
  const picker = {
    'aria-label': pickerLabel,
    'aria-describedby': labelId,
    disabled: props.disabled || props.readOnly,
    form: props.form,
    value,
    onChange,
  };
  const input = {
    ...props,
    id: props.id ?? base,
    'aria-invalid': invalid || undefined,
    'aria-describedby': messageId,
    value: text,
    onChange,
    onInvalid: validate,
    onBlur(event: FocusEvent<HTMLInputElement>) {
      validate();
      onBlur?.(event);
    },
  };
  const message = invalid ? formatError : hint;
  const wrapper = { className: classes('s2g-form-field s2g-color-field', className), style };
  return { wrapper, label, labelId, picker, input, message, messageId, invalid };
}

export const ColorField = forwardRef<HTMLInputElement, ColorFieldProps>(
  function ColorField(props, ref) {
    const { wrapper, label, labelId, picker, input, message, messageId, invalid } =
      useColorField(props);

    return (
      <div {...wrapper}>
        <label id={labelId} htmlFor={input.id}>
          {label}
        </label>
        <div className="s2g-color-inputs">
          <input {...picker} className="s2g-text-field" type="color" />
          <input
            {...input}
            ref={ref}
            className="s2g-text-field"
            type="text"
            dir="ltr"
            spellCheck={false}
            required
            pattern="#[0-9a-fA-F]{6}"
          />
        </div>
        <div
          id={messageId}
          aria-live="polite"
          className={invalid ? 's2g-form-field-error' : 's2g-form-field-hint'}
        >
          {message}
        </div>
      </div>
    );
  },
);
