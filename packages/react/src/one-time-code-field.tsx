import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

export type OneTimeCodeFieldProps = Omit<
  ControlProps<'input'>,
  | 'children'
  | 'type'
  | 'inputMode'
  | 'pattern'
  | 'minLength'
  | 'maxLength'
  | 'value'
  | 'defaultValue'
> & {
  format?: 'numeric' | 'alphanumeric';
  length?: number;
  value?: string;
  defaultValue?: string;
};

function normalizeDigits(text: string) {
  // Arabic-Indic, Persian and full-width digits all start at a multiple of 16.
  return text.replace(/[\u0660-\u0669\u06f0-\u06f9\uff10-\uff19]/g, (digit) =>
    String(digit.charCodeAt(0) % 16),
  );
}

function filterCode(input: HTMLInputElement, invalid: RegExp) {
  const { value, selectionStart } = input;
  const normalized = normalizeDigits(value);
  const code = normalized.replace(invalid, '');
  if (code === value) return;

  const caret = normalized.slice(0, selectionStart ?? value.length).replace(invalid, '').length;
  input.value = code;
  input.setSelectionRange(caret, caret);
}

export const OneTimeCodeField = forwardRef<HTMLInputElement, OneTimeCodeFieldProps>(
  function OneTimeCodeField(
    { format = 'numeric', length = 6, className, onChange, onPaste, ...props },
    ref,
  ) {
    const size = Number.isSafeInteger(length) && length > 0 ? length : 6;
    const alphanumeric = format === 'alphanumeric';
    const invalid = alphanumeric ? /[^A-Za-z0-9]/g : /\D/g;

    return (
      <input
        dir="ltr"
        autoComplete="one-time-code"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...props}
        ref={ref}
        type="text"
        inputMode={alphanumeric ? 'text' : 'numeric'}
        pattern={`${alphanumeric ? '[A-Za-z0-9]' : '[0-9]'}{${size}}`}
        maxLength={size}
        className={classes('s2g-text-field s2g-one-time-code-field', className)}
        onChange={(event) => {
          filterCode(event.currentTarget, invalid);
          onChange?.(event);
        }}
        onPaste={(event) => {
          onPaste?.(event);
          const input = event.currentTarget;
          if (event.defaultPrevented || input.readOnly || input.matches(':disabled')) return;

          const text = event.clipboardData.getData('text');
          const code = normalizeDigits(text).replace(invalid, '');
          const replace = code.length === size;
          if (code === text && (!replace || !input.value)) return;

          event.preventDefault();
          const start = replace ? 0 : input.selectionStart!;
          const end = replace ? input.value.length : input.selectionEnd!;
          const space = size - input.value.length + end - start;
          if (!code || space <= 0) return;
          input.setRangeText(code.slice(0, space), start, end, 'end');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }}
      />
    );
  },
);
