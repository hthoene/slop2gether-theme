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
  length?: number;
  value?: string;
  defaultValue?: string;
};

function filterDigits(input: HTMLInputElement) {
  const { value, selectionStart } = input;
  if (!/\D/.test(value)) return;

  const caret = value.slice(0, selectionStart ?? value.length).replace(/\D/g, '').length;
  input.value = value.replace(/\D/g, '');
  input.setSelectionRange(caret, caret);
}

export const OneTimeCodeField = forwardRef<HTMLInputElement, OneTimeCodeFieldProps>(
  function OneTimeCodeField({ length = 6, className, onChange, onPaste, ...props }, ref) {
    const size = Number.isSafeInteger(length) && length > 0 ? length : 6;

    return (
      <input
        dir="ltr"
        autoComplete="one-time-code"
        spellCheck={false}
        {...props}
        ref={ref}
        type="text"
        inputMode="numeric"
        pattern={`[0-9]{${size}}`}
        maxLength={size}
        className={classes('s2g-text-field s2g-one-time-code-field', className)}
        onChange={(event) => {
          filterDigits(event.currentTarget);
          onChange?.(event);
        }}
        onPaste={(event) => {
          onPaste?.(event);
          const input = event.currentTarget;
          if (event.defaultPrevented || input.readOnly || input.matches(':disabled')) return;

          const text = event.clipboardData.getData('text');
          const digits = text.replace(/\D/g, '');
          const replace = digits.length === size;
          if (digits === text && (!replace || !input.value)) return;

          event.preventDefault();
          const start = replace ? 0 : input.selectionStart!;
          const end = replace ? input.value.length : input.selectionEnd!;
          const space = size - input.value.length + end - start;
          if (!digits || space <= 0) return;
          input.setRangeText(digits.slice(0, space), start, end, 'end');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }}
      />
    );
  },
);
