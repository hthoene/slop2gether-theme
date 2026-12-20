import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';

const defaults = {
  completed: 'Completed',
  current: 'Current',
  upcoming: 'Upcoming',
};

export type FormStepsProps = Omit<ControlProps<'ol'>, 'children' | 'start' | 'reversed'> & {
  'aria-label': string;
  steps: readonly string[];
  current: number;
  labels?: Partial<typeof defaults>;
};

export const FormSteps = forwardRef<HTMLOListElement, FormStepsProps>(function FormSteps(
  { steps, current, labels, className, ...props },
  ref,
) {
  if (!steps.length) return null;
  const active = Number.isSafeInteger(current) ? Math.min(steps.length, Math.max(1, current)) : 1;

  return (
    <ol {...props} role="list" ref={ref} className={classes('s2g-form-steps', className)}>
      {steps.map((label, index) => {
        const number = index + 1;
        const state = number === active ? 'current' : number < active ? 'completed' : 'upcoming';
        return (
          <li key={number} aria-current={state === 'current' ? 'step' : undefined}>
            <span aria-hidden="true">{state === 'completed' ? '✓' : number}</span>
            <span>
              {label}
              <small>{labels?.[state] ?? defaults[state]}</small>
            </span>
          </li>
        );
      })}
    </ol>
  );
});
