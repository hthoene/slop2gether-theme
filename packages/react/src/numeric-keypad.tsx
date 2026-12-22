'use client';

import { forwardRef, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const numericKeypadTexts = {
  decimalLabel: 'Decimal separator',
  backspaceLabel: 'Delete last digit',
};

type Precision = {
  replaceOnInput?: boolean;
  integerDigits?: number;
  fractionDigits?: number;
};

type KeyLabels = {
  decimalSeparator?: '.' | ',';
  decimalLabel?: string;
  backspaceLabel?: string;
};

export type NumericKeypadProps = Omit<ControlProps<'div'>, 'role'> &
  Precision &
  KeyLabels & {
    label: string;
    value: string;
    onValueChange: (value: string) => void;
    disabled?: boolean;
  };

function edit(
  value: string,
  key: string,
  { replaceOnInput, integerDigits = Infinity, fractionDigits = 2 }: Precision,
) {
  if (key === 'Backspace') return value.slice(0, -1);
  if (key === 'Delete') return '';
  const draft = replaceOnInput ? '' : value;
  const [whole, fraction] = draft.split('.');
  if (key === '.' || key === ',') {
    return fractionDigits > 0 && fraction === undefined ? (whole || '0') + '.' : value;
  }
  if (fraction !== undefined) return fraction.length < fractionDigits ? draft + key : value;
  if (whole === '0') return key;
  return whole.length < integerDigits ? whole + key : value;
}

function Keys({
  decimalSeparator = '.',
  decimalLabel,
  backspaceLabel,
  fractionDigits = 2,
  locked,
  enter,
}: KeyLabels & { fractionDigits?: number; locked: boolean; enter: (key: string) => void }) {
  const texts = useTexts('NumericKeypad', numericKeypadTexts, { decimalLabel, backspaceLabel });
  return (
    <div data-keys="" dir="ltr">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', decimalSeparator, '0', 'Backspace'].map(
        (key) => {
          const decimal = key === decimalSeparator;
          const backspace = key === 'Backspace';
          return (
            <Button
              key={key}
              disabled={locked || (decimal && !fractionDigits)}
              aria-label={
                decimal ? texts.decimalLabel : backspace ? texts.backspaceLabel : undefined
              }
              onClick={() => enter(key)}
            >
              {backspace ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <path d="M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8zM11 9l6 6m0-6-6 6" />
                </svg>
              ) : (
                key
              )}
            </Button>
          );
        },
      )}
    </div>
  );
}

function isKeypadEvent(event: KeyboardEvent<HTMLDivElement>) {
  return (
    !event.defaultPrevented &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.nativeEvent.isComposing &&
    event.target instanceof HTMLElement &&
    event.target.matches('button, input[type="radio"]') &&
    /^([0-9.,]|Backspace|Delete)$/.test(event.key)
  );
}

export const NumericKeypad = forwardRef<HTMLDivElement, NumericKeypadProps>(
  function NumericKeypad(props, ref) {
    const {
      label,
      value,
      onValueChange,
      replaceOnInput,
      integerDigits,
      fractionDigits,
      decimalSeparator,
      decimalLabel,
      backspaceLabel,
      disabled,
      className,
      children,
      onKeyDown,
      ...rest
    } = props;
    const locked = disabled || rest['aria-disabled'] === true || rest['aria-disabled'] === 'true';
    const enter = (key: string) => {
      const next = edit(value, key, { replaceOnInput, integerDigits, fractionDigits });
      if (next !== value || replaceOnInput) onValueChange(next);
    };

    return (
      <div
        {...rest}
        ref={ref}
        role="group"
        aria-label={label}
        aria-disabled={locked || undefined}
        className={classes('s2g-numeric-keypad', className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!locked && isKeypadEvent(event)) {
            event.preventDefault();
            enter(event.key);
          }
        }}
      >
        {children}
        <Keys
          decimalSeparator={decimalSeparator}
          decimalLabel={decimalLabel}
          backspaceLabel={backspaceLabel}
          fractionDigits={fractionDigits}
          locked={locked}
          enter={enter}
        />
      </div>
    );
  },
);
