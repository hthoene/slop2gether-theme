'use client';

import { forwardRef, useState, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { FocusArea } from './focus-area.js';
import { useTexts } from './language.js';

export type AssistantStep = {
  id: string;
  label: string;
  state: 'waiting' | 'running' | 'done' | 'failed' | 'skipped';
  /** Outcome in a few words, such as the reason for a failure. */
  summary?: ReactNode;
  /** What the step worked with and what it returned. Shown on demand. */
  input?: ReactNode;
  result?: ReactNode;
  time?: ReactNode;
};

type Counts = Record<AssistantStep['state'], number>;

export const assistantStepsTexts = {
  waiting: 'Waiting',
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
  skipped: 'Skipped',
  input: 'Input',
  result: 'Result',
  retry: 'Try again',
  /** Current position while the steps are running. */
  progress: (position: number, total: number) => `Step ${position} of ${total}`,
  finished: ({ done, failed, skipped }: Counts) =>
    [
      `${done} ${done === 1 ? 'step' : 'steps'} done`,
      failed && `${failed} failed`,
      skipped && `${skipped} skipped`,
    ]
      .filter(Boolean)
      .join(', '),
  earlier: (count: number) => `Show ${count} earlier ${count === 1 ? 'step' : 'steps'}`,
};

export type AssistantStepsProps = Omit<ControlProps<'div'>, 'children'> & {
  steps: readonly AssistantStep[];
  onRetry?: (id: string) => void;
  defaultOpen?: boolean;
  /** Longer runs start with the latest steps and offer the rest. */
  visibleSteps?: number;
  labels?: Partial<typeof assistantStepsTexts>;
};

const icons = {
  waiting: 'M8 8h.01',
  running: 'M8 2.5A5.5 5.5 0 1 1 2.5 8',
  done: 'm3.5 8.5 3 3 6-7',
  failed: 'm4 4 8 8M12 4l-8 8',
  skipped: 'M4 8h8',
};

function StateIcon({ state, label }: { state: AssistantStep['state']; label?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-state={state}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d={icons[state]} />
    </svg>
  );
}

type Texts = typeof assistantStepsTexts;

function Step({
  step,
  number,
  onRetry,
  texts,
}: Pick<AssistantStepsProps, 'onRetry'> & { step: AssistantStep; number: number; texts: Texts }) {
  const { label, state, summary, input, result, time } = step;
  const named = state === 'failed' || state === 'skipped';
  const line = (
    <>
      <StateIcon state={state} label={named ? undefined : texts[state]} />
      <span>
        <span dir="auto" className={input || result ? 's2g-step-more' : undefined}>
          {label}
        </span>
        {(named || summary) && (
          <small>
            {named && texts[state]}
            {named && summary && '. '}
            {summary}
          </small>
        )}
      </span>
      {time && <small>{time}</small>}
    </>
  );
  return (
    <li value={number} data-state={state} aria-current={state === 'running' ? 'step' : undefined}>
      {input || result ? (
        <details className="s2g-step-line">
          <summary>{line}</summary>
          <dl>
            {input && (
              <>
                <dt>{texts.input}</dt>
                <dd>{input}</dd>
              </>
            )}
            {result && (
              <>
                <dt>{texts.result}</dt>
                <dd>{result}</dd>
              </>
            )}
          </dl>
        </details>
      ) : (
        <div className="s2g-step-line">
          <div>{line}</div>
        </div>
      )}
      {state === 'failed' && onRetry && (
        <FocusArea>
          <Button onClick={() => onRetry(step.id)} aria-label={`${texts.retry}: ${label}`}>
            {texts.retry}
          </Button>
        </FocusArea>
      )}
    </li>
  );
}

function summarize(steps: readonly AssistantStep[], texts: Texts) {
  const running = steps.findIndex(({ state }) => state === 'running');
  if (running >= 0) {
    return { state: 'running' as const, text: steps[running].label, position: running + 1 };
  }
  const counts: Counts = { waiting: 0, running: 0, done: 0, failed: 0, skipped: 0 };
  for (const { state } of steps) counts[state]++;
  const state = counts.failed ? 'failed' : counts.waiting ? 'waiting' : 'done';
  return { state: state as AssistantStep['state'], text: texts.finished(counts), position: 0 };
}

export const AssistantSteps = forwardRef<HTMLDivElement, AssistantStepsProps>(
  function AssistantSteps(
    { steps, onRetry, defaultOpen = false, visibleSteps = 6, labels, className, ...props },
    ref,
  ) {
    const texts = useTexts('AssistantSteps', assistantStepsTexts, labels);
    const [open, setOpen] = useState(defaultOpen);
    const [all, setAll] = useState(false);
    if (!steps.length) return null;
    const { state, text, position } = summarize(steps, texts);
    const hidden = all ? 0 : Math.max(0, steps.length - visibleSteps);
    // Failures stay in view, both in a closed list and among the earlier steps.
    const shown = steps
      .map((step, index) => ({ step, number: index + 1 }))
      .filter(({ step, number }) =>
        open ? number > hidden || step.state === 'failed' : step.state === 'failed',
      );
    const omitted = open ? steps.length - shown.length : 0;

    return (
      <div
        {...props}
        ref={ref}
        tabIndex={-1}
        data-focus-home=""
        className={classes('s2g-assistant-steps', className)}
      >
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          <StateIcon state={state} />
          <span dir="auto" className="s2g-step-more">
            {text}
          </span>
          {position > 0 && <small>{texts.progress(position, steps.length)}</small>}
        </button>
        {omitted > 0 && (
          <FocusArea>
            <Button onClick={() => setAll(true)}>{texts.earlier(omitted)}</Button>
          </FocusArea>
        )}
        {shown.length > 0 && (
          <ol>
            {shown.map(({ step, number }) => (
              <Step key={step.id} step={step} number={number} onRetry={onRetry} texts={texts} />
            ))}
          </ol>
        )}
      </div>
    );
  },
);
