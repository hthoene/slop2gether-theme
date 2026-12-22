'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const formStepsTexts = {
  completed: 'Completed',
  skipped: 'Skipped',
  current: 'Current',
  upcoming: 'Upcoming',
  optional: 'Optional',
  error: 'Error',
};

export type FormStepsProps = Omit<ControlProps<'ol'>, 'children' | 'start' | 'reversed'> & {
  'aria-label': string;
  steps: readonly string[];
  current: number;
  optionalSteps?: readonly number[];
  skippedSteps?: readonly number[];
  errorSteps?: readonly number[];
  onStepChange?: (step: number) => void;
  labels?: Partial<typeof formStepsTexts>;
};

function stepState(number: number, active: number, hasError: boolean, skipped: boolean) {
  if (number === active) return 'current';
  if (number > active) return 'upcoming';
  if (hasError) return 'error';
  return skipped ? 'skipped' : 'completed';
}

export const FormSteps = forwardRef<HTMLOListElement, FormStepsProps>(function FormSteps(
  {
    steps,
    current,
    optionalSteps,
    skippedSteps,
    errorSteps,
    onStepChange,
    labels,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('FormSteps', formStepsTexts, labels);
  if (!steps.length) return null;
  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const active = Number.isSafeInteger(current) ? Math.min(steps.length, Math.max(1, current)) : 1;

  return (
    <ol {...props} role="list" ref={ref} className={classes('s2g-form-steps', className)}>
      {steps.map((label, index) => {
        const number = index + 1;
        const onReturn = number < active ? onStepChange : undefined;
        const hasError = errorSteps?.includes(number) ?? false;
        const state = stepState(number, active, hasError, skippedSteps?.includes(number) ?? false);
        const status = [texts[state]];
        if (hasError && state !== 'error') status.push(texts.error);
        if (number >= active && optionalSteps?.includes(number)) {
          status.push(texts.optional);
        }
        const marker = state === 'completed' ? '✓' : state === 'error' ? '!' : number;
        const content = (
          <>
            <span aria-hidden="true">{marker}</span>
            <span>
              {onReturn ? <span>{label}</span> : label}
              <small>{status.join(' · ')}</small>
            </span>
          </>
        );
        return (
          <li
            key={number}
            aria-current={number === active ? 'step' : undefined}
            data-skipped={state === 'skipped' || undefined}
            data-error={hasError || undefined}
          >
            {onReturn ? (
              <button
                type="button"
                aria-disabled={locked || undefined}
                onClick={locked ? undefined : () => onReturn(number)}
              >
                {content}
              </button>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
});
