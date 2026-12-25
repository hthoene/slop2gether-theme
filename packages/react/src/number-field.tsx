'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  canStepNumber,
  numberFieldTexts as themeTexts,
  stepNumber,
} from '@slop2gether/theme/components/number-field.mjs';
import { AffixField } from './affix-field.js';
import { Button } from './button.js';
import type { TextFieldProps } from './text-field.js';
import { useTexts } from './language.js';

export const numberFieldTexts = {
  ...themeTexts,
  decreaseLabel: 'Decrease',
  increaseLabel: 'Increase',
};

export type NumberFieldProps = Omit<
  TextFieldProps,
  'characterCount' | 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue'
> & {
  min?: number;
  max?: number;
  step?: number;
  value?: string | number;
  defaultValue?: string | number;
  unit?: string;
  /** Set to `false` to leave out the plus and minus buttons. */
  steppers?: boolean;
  /** Shows thousands separators in the language of the page while the field is not focused. */
  grouping?: boolean;
  decreaseLabel?: string;
  increaseLabel?: string;
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useNumberInput({ value, defaultValue, form, min, max, step }: NumberFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [decreaseBlocked, setDecreaseBlocked] = useState(false);
  const [increaseBlocked, setIncreaseBlocked] = useState(false);

  useClientLayoutEffect(() => {
    const field = input.current!;
    const update = () => {
      setDecreaseBlocked(!canStepNumber(field, 'stepDown'));
      setIncreaseBlocked(!canStepNumber(field, 'stepUp'));
    };
    update();
    if (value != null) return;
    const owner = field.form;
    const reset = () => setTimeout(update, 0);
    field.addEventListener('input', update);
    owner?.addEventListener('reset', reset);
    return () => {
      field.removeEventListener('input', update);
      owner?.removeEventListener('reset', reset);
    };
  }, [value, defaultValue, form, min, max, step]);

  return { input, decreaseBlocked, increaseBlocked };
}

export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  { unit, steppers = true, grouping, decreaseLabel, increaseLabel, ...props },
  ref,
) {
  const texts = useTexts('NumberField', numberFieldTexts, { decreaseLabel, increaseLabel });
  const { input, decreaseBlocked, increaseBlocked } = useNumberInput(props);
  useImperativeHandle(ref, () => input.current!, []);
  const ariaDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const readOnly = props.readOnly || ariaDisabled;
  const locked = props.disabled || readOnly;

  return (
    <div className="s2g-number-field">
      <AffixField
        data-s2g-number-format={grouping ? 'grouped' : undefined}
        {...props}
        ref={input}
        type="number"
        readOnly={readOnly}
        suffixText={unit}
      />
      {steppers && (
        <div>
          <Button
            aria-label={texts.decreaseLabel}
            aria-controls={props.id}
            disabled={locked}
            aria-disabled={decreaseBlocked || undefined}
            onClick={() => !decreaseBlocked && stepNumber(input.current!, 'stepDown')}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
              <path d="M3 8h10" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </Button>
          <Button
            aria-label={texts.increaseLabel}
            aria-controls={props.id}
            disabled={locked}
            aria-disabled={increaseBlocked || undefined}
            onClick={() => !increaseBlocked && stepNumber(input.current!, 'stepUp')}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
              <path d="M3 8h10M8 3v10" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </Button>
        </div>
      )}
    </div>
  );
});
