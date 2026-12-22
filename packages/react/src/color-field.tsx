'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { classes, type ControlProps } from './control.js';
import { Button } from './button.js';
import { Popover, type PopoverProps } from './popover.js';
import { Slider } from './slider.js';
import { useTexts } from './language.js';

export const colorFieldTexts = {
  pickerLabel: 'Choose color',
  channelLabels: ['Red', 'Green', 'Blue'] as readonly [string, string, string],
  doneLabel: 'Done',
  hint: 'Pick a color or type #RGB or #RRGGBB.',
  formatError: 'Use # followed by three or six digits (0–9, A–F).',
};

const shortHexColor = /^#[0-9a-f]{3}$/i;
const hexColor = /^#[0-9a-f]{6}$/i;

export type ColorFieldProps = Pick<
  ControlProps<'input'>,
  | 'id'
  | 'name'
  | 'form'
  | 'disabled'
  | 'aria-disabled'
  | 'readOnly'
  | 'className'
  | 'style'
  | 'onBlur'
  | 'onFocus'
> & {
  label: string;
  value: string;
  onValueChange: (color: string) => void;
  pickerLabel?: string;
  palette?: readonly { label: string; value: string }[];
  channelLabels?: readonly [string, string, string];
  doneLabel?: string;
  hint?: string;
  formatError?: string;
};

function useHexDraft(value: string, onValueChange: ColorFieldProps['onValueChange']) {
  const field = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<{ base: string; text: string; invalid: boolean }>();
  if (draft && draft.base !== value) setDraft(undefined);

  function change(text: string) {
    if (hexColor.test(text)) {
      setDraft(undefined);
      onValueChange(text);
    } else {
      setDraft({ base: value, text, invalid: text !== '' && !/^#[0-9a-f]{0,5}$/i.test(text) });
    }
  }

  function validate() {
    const input = field.current;
    if (!draft || !input || input.disabled || input.readOnly) return;
    if (shortHexColor.test(input.value)) {
      // FormData and blur handlers can read the field before React renders the new value.
      input.value = input.value.replace(/[0-9a-f]/gi, '$&$&');
      change(input.value);
    } else if (!hexColor.test(input.value)) {
      setDraft({ ...draft, invalid: true });
    }
  }

  useEffect(() => {
    const form = field.current?.form;
    if (!form || !draft || !shortHexColor.test(draft.text)) return;
    form.addEventListener('submit', validate, true);
    return () => form.removeEventListener('submit', validate, true);
  });

  return { field, text: draft?.text ?? value, invalid: draft?.invalid, change, validate };
}

function replaceChannel(color: string, index: number, level: number) {
  const offset = 1 + index * 2;
  const hex = level.toString(16).padStart(2, '0');
  return (color.slice(0, offset) + hex + color.slice(offset + 2)).toLowerCase();
}

type ColorPickerProps = Pick<ColorFieldProps, 'value' | 'onValueChange' | 'palette'> & {
  channelLabels: readonly string[];
  doneLabel: string;
  triggerProps: NonNullable<PopoverProps['triggerProps']>;
};

function ColorPalette({ palette, value, onValueChange, triggerProps }: ColorPickerProps) {
  const colors = palette?.filter((color) => hexColor.test(color.value));
  if (!colors?.length) return null;

  return (
    <div className="s2g-color-palette">
      {colors.map((color) => (
        <Button
          key={color.value}
          aria-pressed={color.value.toLowerCase() === value.toLowerCase()}
          disabled={triggerProps.disabled}
          aria-disabled={triggerProps['aria-disabled']}
          form={triggerProps.form}
          onClick={() => onValueChange(color.value)}
        >
          <span className="s2g-color-swatch" style={{ backgroundColor: color.value }} />
          {color.label}
          <span aria-hidden="true">✓</span>
        </Button>
      ))}
    </div>
  );
}

function ColorPicker(props: ColorPickerProps) {
  const { value, onValueChange, triggerProps, channelLabels, doneLabel } = props;
  const panelId = useId();
  const swatch = <span className="s2g-color-swatch" style={{ backgroundColor: value }} />;
  return (
    <Popover id={panelId} label={swatch} triggerProps={triggerProps}>
      <ColorPalette {...props} />
      {channelLabels.map((label, index) => (
        <Slider
          key={index}
          label={label}
          max={255}
          value={parseInt(value.slice(1 + index * 2, 3 + index * 2), 16)}
          style={{
            '--s2g-color-start': replaceChannel(value, index, 0),
            '--s2g-color-end': replaceChannel(value, index, 255),
          }}
          disabled={triggerProps.disabled}
          aria-disabled={triggerProps['aria-disabled']}
          form={triggerProps.form}
          onChange={(event) =>
            onValueChange(replaceChannel(value, index, event.target.valueAsNumber))
          }
        />
      ))}
      <div className="s2g-color-preview">
        {swatch}
        <code dir="ltr">{value}</code>
        <Button variant="primary" popoverTarget={panelId} popoverTargetAction="hide">
          {doneLabel}
        </Button>
      </div>
    </Popover>
  );
}

function useColorField({
  label,
  value,
  onValueChange,
  pickerLabel,
  palette,
  channelLabels,
  doneLabel,
  hint,
  formatError,
  className,
  style,
  onBlur,
  ...props
}: ColorFieldProps) {
  const texts = useTexts('ColorField', colorFieldTexts, {
    pickerLabel,
    hint,
    formatError,
    channelLabels,
    doneLabel,
  });
  const base = useId();
  const labelId = `${base}-label`;
  const messageId = `${base}-message`;
  const { field, text, invalid, change, validate } = useHexDraft(value, onValueChange);
  const ariaDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    if (!input.disabled && !input.readOnly) change(input.value);
  };
  const picker = {
    triggerProps: {
      className: 's2g-color-trigger',
      'aria-label': texts.pickerLabel,
      'aria-disabled': props['aria-disabled'],
      'aria-describedby': labelId,
      disabled: props.disabled || props.readOnly,
      form: props.form,
    },
    palette,
    channelLabels: texts.channelLabels,
    doneLabel: texts.doneLabel,
    value,
    onValueChange: change,
  };
  const input = {
    ...props,
    ref: field,
    readOnly: props.readOnly || ariaDisabled,
    id: props.id ?? base,
    'aria-invalid': invalid || undefined,
    'aria-describedby': messageId,
    value: text,
    onChange,
    onInvalid: validate,
    onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if (event.key === 'Enter' && !event.nativeEvent.isComposing && !event.defaultPrevented) {
        validate();
      }
    },
    onBlur(event: FocusEvent<HTMLInputElement>) {
      validate();
      onBlur?.(event);
    },
  };
  const message = invalid ? texts.formatError : texts.hint;
  const wrapper = { className: classes('s2g-form-field s2g-color-field', className), style };
  return { wrapper, label, labelId, picker, input, message, messageId, invalid };
}

export const ColorField = forwardRef<HTMLInputElement, ColorFieldProps>(
  function ColorField(props, ref) {
    const { wrapper, label, labelId, picker, input, message, messageId, invalid } =
      useColorField(props);
    useImperativeHandle(ref, () => input.ref.current!, []);

    return (
      <div {...wrapper} data-s2g-popover-anchor="">
        <label id={labelId} htmlFor={input.id}>
          {label}
        </label>
        <div className="s2g-color-inputs">
          <ColorPicker {...picker} />
          <input
            {...input}
            className="s2g-text-field"
            type="text"
            dir="ltr"
            spellCheck={false}
            required
            pattern="#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?"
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
