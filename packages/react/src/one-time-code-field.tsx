'use client';

import { forwardRef, useCallback, type ClipboardEvent } from 'react';
import { useCharacterCount, type CountFormatter } from './character-count.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const oneTimeCodeFieldTexts = {
  remaining: (count: number, format: 'numeric' | 'alphanumeric') => {
    if (count === 0) return 'Code complete';
    const unit = format === 'alphanumeric' ? 'character' : 'digit';
    const amount = Math.abs(count);
    const units = `${amount} ${unit}${amount === 1 ? '' : 's'}`;
    return count < 0 ? `${units} over the limit` : `${units} left`;
  },
};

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
  characterCount?: boolean | CountFormatter;
  format?: 'numeric' | 'alphanumeric';
  length?: number;
  value?: string;
  defaultValue?: string;
};

const nonDigit = /\D/g;
const nonAlphanumeric = /[^A-Za-z0-9]/g;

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

function pasteCode(event: ClipboardEvent<HTMLInputElement>, invalid: RegExp, size: number) {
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
}

export const OneTimeCodeField = forwardRef<HTMLInputElement, OneTimeCodeFieldProps>(
  function OneTimeCodeField(
    { format = 'numeric', length = 6, characterCount, className, onChange, onPaste, ...props },
    ref,
  ) {
    const texts = useTexts('OneTimeCodeField', oneTimeCodeFieldTexts);
    const size = Number.isSafeInteger(length) && length > 0 ? length : 6;
    const alphanumeric = format === 'alphanumeric';
    const invalid = alphanumeric ? nonAlphanumeric : nonDigit;
    const ariaDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
    // The native input listener runs before React filters the uncontrolled value.
    const measure = useCallback(
      (value: string) => normalizeDigits(value).replace(invalid, '').length,
      [invalid],
    );
    const { attributes, counter } = useCharacterCount(
      ref,
      characterCount === true ? (remaining) => texts.remaining(remaining, format) : characterCount,
      { ...props, maxLength: size },
      { measure, announce: true },
    );

    return (
      <>
        <input
          dir="ltr"
          autoComplete="one-time-code"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          {...props}
          {...attributes}
          type="text"
          readOnly={props.readOnly || ariaDisabled}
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
            pasteCode(event, invalid, size);
          }}
        />
        {counter}
      </>
    );
  },
);
