'use client';

import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';
import { Radio } from './radio.js';
import { useTexts } from './language.js';

export const pollTexts = {
  instruction: 'Choose one',
};

export type PollOption = { value: string; label: string; otherVotes: number };

export type PollProps = Omit<ControlProps<'fieldset'>, 'children'> & {
  question: string;
  options: readonly PollOption[];
  value?: string;
  onValueChange: (value: string) => void;
  formatVotes?: (count: number) => string;
  instruction?: string;
};

function votes(count: number) {
  return count === 1 ? '1 vote' : count + ' votes';
}

export const Poll = forwardRef<HTMLFieldSetElement, PollProps>(function Poll(
  {
    question,
    options,
    value,
    onValueChange,
    formatVotes = votes,
    instruction,
    name,
    form,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('Poll', pollTexts, { instruction });
  const id = useId();
  const counts = options.map((option) => option.otherVotes + Number(option.value === value));
  const total = counts.reduce((sum, count) => sum + count, 0);

  return (
    <fieldset {...props} ref={ref} form={form} className={classes('s2g-poll', className)}>
      <legend>{question}</legend>
      <div data-summary>
        {texts.instruction} · {formatVotes(total)}
      </div>
      {options.map((option, index) => {
        const count = counts[index];
        return (
          <label key={option.value}>
            <Radio
              name={name ?? id}
              form={form}
              value={option.value}
              checked={value === option.value}
              onChange={() => onValueChange(option.value)}
              aria-label={option.label + ', ' + formatVotes(count)}
            />
            <bdi>{option.label}</bdi>
            <span data-count>{count}</span>
            <span data-track aria-hidden="true">
              <span style={{ inlineSize: (total ? (100 * count) / total : 0) + '%' }} />
            </span>
          </label>
        );
      })}
    </fieldset>
  );
});
