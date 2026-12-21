import { useEffect, useId, useImperativeHandle, useRef, useState, type ForwardedRef } from 'react';
import type { ControlProps } from './control.js';

export type CountFormatter = (remaining: number) => string;

export type CharacterCountProps = {
  characterCount?:
    | boolean
    | CountFormatter
    | {
        warnAt: number;
        warning?: string;
        format?: CountFormatter;
      };
};

type Field = HTMLInputElement | HTMLTextAreaElement;
type LengthProps = Pick<
  ControlProps<'input'>,
  'value' | 'defaultValue' | 'maxLength' | 'form' | 'aria-describedby'
>;

function formatCount(remaining: number) {
  if (remaining === 0) return 'Character limit reached';
  const count = Math.abs(remaining);
  const unit = count === 1 ? 'character' : 'characters';
  return `${count} ${unit} ${remaining < 0 ? 'over the limit' : 'left'}`;
}

function textLength(value: string) {
  return value.length;
}

function useFieldLength(
  field: { readonly current: Field | null },
  track: boolean,
  { value, defaultValue, form }: LengthProps,
  measure: typeof textLength,
) {
  const [length, setLength] = useState(() => measure(String(defaultValue ?? '')));
  useEffect(() => {
    const control = field.current!;
    if (!track) return;
    const owner = control.form;
    const update = () => setLength(measure(control.value));
    const reset = () => setTimeout(update, 0);
    update();
    control.addEventListener('input', update);
    owner?.addEventListener('reset', reset);
    return () => {
      control.removeEventListener('input', update);
      owner?.removeEventListener('reset', reset);
    };
  }, [track, form, measure]);

  return value == null ? length : measure(String(value).replace(/\r\n/g, '\n'));
}

export function useCharacterCount<T extends Field>(
  ref: ForwardedRef<T>,
  enabled: CharacterCountProps['characterCount'],
  props: LengthProps,
  { measure = textLength, announce = false } = {},
) {
  const { maxLength, 'aria-describedby': description } = props;
  const id = useId();
  const field = useRef<T>(null);
  useImperativeHandle(ref, () => field.current!, []);
  const active = enabled && maxLength != null && Number.isInteger(maxLength) && maxLength >= 0;
  const length = useFieldLength(field, Boolean(active && props.value == null), props, measure);
  const attributes = { ref: field, 'aria-describedby': description };
  if (!active) return { attributes, counter: null };

  const remaining = maxLength - length;
  const options = typeof enabled === 'object' ? enabled : undefined;
  const format = typeof enabled === 'function' ? enabled : (options?.format ?? formatCount);
  const message = format(remaining);
  const warning =
    options && Number.isInteger(options.warnAt) && remaining > 0 && remaining <= options.warnAt;
  return {
    attributes: { ...attributes, 'aria-describedby': description ? `${description} ${id}` : id },
    counter: (
      <span
        className="s2g-character-count"
        id={id}
        data-warning={warning || undefined}
        data-limit={remaining <= 0 || undefined}
      >
        <span role="status" dir="auto">
          {warning ? (options.warning ?? 'Near limit') : (announce || remaining <= 0) && message}
        </span>
        <span dir="auto" aria-live="off">
          {warning && ' · '}
          {!announce && remaining > 0 && message}
        </span>
      </span>
    ),
  };
}
