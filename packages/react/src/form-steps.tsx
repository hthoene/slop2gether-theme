import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

const defaults = {
  completed: 'Completed',
  current: 'Current',
  upcoming: 'Upcoming',
  error: 'Error',
};

export type FormStepsProps = Omit<ControlProps<'ol'>, 'children' | 'start' | 'reversed'> & {
  'aria-label': string;
  steps: readonly string[];
  current: number;
  errorSteps?: readonly number[];
  onStepChange?: (step: number) => void;
  labels?: Partial<typeof defaults>;
};

export const FormSteps = forwardRef<HTMLOListElement, FormStepsProps>(function FormSteps(
  { steps, current, errorSteps, onStepChange, labels, className, ...props },
  ref,
) {
  if (!steps.length) return null;
  const active = Number.isSafeInteger(current) ? Math.min(steps.length, Math.max(1, current)) : 1;
  const errorLabel = labels?.error ?? defaults.error;

  return (
    <ol {...props} role="list" ref={ref} className={classes('s2g-form-steps', className)}>
      {steps.map((label, index) => {
        const number = index + 1;
        const state = number === active ? 'current' : number < active ? 'completed' : 'upcoming';
        const onReturn = state === 'completed' ? onStepChange : undefined;
        const hasError = errorSteps?.includes(number);
        const status = labels?.[state] ?? defaults[state];
        const errorStatus = state === 'completed' ? errorLabel : `${status} · ${errorLabel}`;
        const completedMarker = hasError ? '!' : '✓';
        const content = (
          <>
            <span aria-hidden="true">{state === 'completed' ? completedMarker : number}</span>
            <span>
              {onReturn ? <span>{label}</span> : label}
              <small>{hasError ? errorStatus : status}</small>
            </span>
          </>
        );
        return (
          <li
            key={number}
            aria-current={state === 'current' ? 'step' : undefined}
            data-error={hasError || undefined}
          >
            {onReturn ? (
              <button type="button" onClick={() => onReturn(number)}>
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
