import { useEffect, useId, useImperativeHandle, useRef, useState, type ForwardedRef } from 'react';
import type { ControlProps } from './control.js';

export type CharacterCountProps = {
  characterCount?: boolean | ((remaining: number) => string);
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

function useFieldLength(
  field: { readonly current: Field | null },
  track: boolean,
  { value, defaultValue, form }: LengthProps,
) {
  const [length, setLength] = useState(() => String(defaultValue ?? '').length);
  useEffect(() => {
    const control = field.current!;
    if (!track) return;
    const owner = control.form;
    const update = () => setLength(control.value.length);
    const reset = () => setTimeout(update, 0);
    update();
    control.addEventListener('input', update);
    owner?.addEventListener('reset', reset);
    return () => {
      control.removeEventListener('input', update);
      owner?.removeEventListener('reset', reset);
    };
  }, [track, form]);

  return value == null ? length : String(value).replace(/\r\n/g, '\n').length;
}

export function useCharacterCount<T extends Field>(
  ref: ForwardedRef<T>,
  enabled: CharacterCountProps['characterCount'],
  props: LengthProps,
) {
  const { maxLength, 'aria-describedby': description } = props;
  const id = useId();
  const field = useRef<T>(null);
  useImperativeHandle(ref, () => field.current!, []);
  const active = enabled && maxLength != null && Number.isInteger(maxLength) && maxLength >= 0;
  const length = useFieldLength(field, Boolean(active && props.value == null), props);
  const attributes = { ref: field, 'aria-describedby': description };
  if (!active) return { attributes, counter: null };

  const remaining = maxLength - length;
  const message = typeof enabled === 'function' ? enabled(remaining) : formatCount(remaining);
  return {
    attributes: { ...attributes, 'aria-describedby': description ? `${description} ${id}` : id },
    counter: (
      <span className="s2g-character-count" id={id} data-limit={remaining <= 0 || undefined}>
        <span dir="auto" aria-live="off">
          {remaining > 0 && message}
        </span>
        <span role="status" dir="auto">
          {remaining <= 0 && message}
        </span>
      </span>
    ),
  };
}
