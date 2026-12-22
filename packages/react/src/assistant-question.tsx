'use client';

import { forwardRef, useId, useState } from 'react';
import { Button } from './button.js';
import { ChoiceCard } from './choice-card.js';
import { classes, type ControlProps } from './control.js';
import { FocusArea } from './focus-area.js';
import { FormField } from './form-field.js';
import { useTexts } from './language.js';
import { TextField } from './text-field.js';

export type QuestionChoice = { id: string; label: string; description?: string };
export type QuestionAnswer = { choices: readonly string[]; text?: string };

export const assistantQuestionTexts = {
  own: 'Another answer',
  send: 'Send',
  sendChoices: 'Send answer',
  answered: 'Your answer',
  change: 'Change answer',
};

export type AssistantQuestionProps = Omit<ControlProps<'div'>, 'children'> & {
  question: string;
  hint?: string;
  choices?: readonly QuestionChoice[];
  /** Collect several choices before sending. A single choice is sent directly. */
  multiple?: boolean;
  /** Offer a field for an answer that is not in the list. */
  ownAnswer?: boolean;
  answer?: QuestionAnswer;
  onAnswer: (answer: QuestionAnswer) => void;
  /** Reopen an answered question. */
  onChangeAnswer?: () => void;
  disabled?: boolean;
  labels?: Partial<typeof assistantQuestionTexts>;
};

function Choices({
  choices,
  multiple,
  disabled,
  selected,
  onSelect,
  onAnswer,
}: Pick<AssistantQuestionProps, 'multiple' | 'disabled' | 'onAnswer'> & {
  choices: readonly QuestionChoice[];
  selected: readonly string[];
  onSelect: (selected: string[]) => void;
}) {
  if (multiple) {
    return (
      <div className="s2g-choice-group">
        {choices.map(({ id, label, description }) => (
          <ChoiceCard
            key={id}
            type="checkbox"
            label={label}
            description={description}
            disabled={disabled}
            checked={selected.includes(id)}
            onChange={() =>
              onSelect(
                selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
              )
            }
          />
        ))}
      </div>
    );
  }
  return (
    <ul role="list">
      {choices.map(({ id, label, description }) => (
        <li key={id}>
          <button type="button" disabled={disabled} onClick={() => onAnswer({ choices: [id] })}>
            <strong>{label}</strong>
            {description && <span>{description}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

export const AssistantQuestion = forwardRef<HTMLDivElement, AssistantQuestionProps>(
  function AssistantQuestion(
    {
      question,
      hint,
      choices = [],
      multiple,
      ownAnswer,
      answer,
      onAnswer,
      onChangeAnswer,
      disabled,
      labels,
      className,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('AssistantQuestion', assistantQuestionTexts, labels);
    const id = useId();
    const [selected, setSelected] = useState<string[]>([]);
    const [text, setText] = useState('');
    const own = text.trim();
    const ready = Boolean(own || (multiple && selected.length));
    const given = answer && [
      ...choices.filter((choice) => answer.choices.includes(choice.id)).map(({ label }) => label),
      ...(answer.text ? [answer.text] : []),
    ];

    function send() {
      if (disabled || !ready) return;
      onAnswer({ choices: multiple ? selected : [], text: own || undefined });
    }

    return (
      <div
        {...props}
        ref={ref}
        role="group"
        aria-labelledby={id}
        aria-describedby={hint ? id + '-hint' : undefined}
        tabIndex={-1}
        data-focus-home=""
        className={classes('s2g-assistant-question', className)}
      >
        <strong id={id} dir="auto">
          {question}
        </strong>
        {hint && <small id={id + '-hint'}>{hint}</small>}
        {given ? (
          <FocusArea key="answer" className="s2g-question-answer">
            <span>
              {texts.answered}: <strong dir="auto">{given.join(', ')}</strong>
            </span>
            {onChangeAnswer && (
              <Button disabled={disabled} onClick={onChangeAnswer}>
                {texts.change}
              </Button>
            )}
          </FocusArea>
        ) : (
          <FocusArea key="choices">
            {choices.length > 0 && (
              <Choices
                choices={choices}
                multiple={multiple}
                disabled={disabled}
                selected={selected}
                onSelect={setSelected}
                onAnswer={onAnswer}
              />
            )}
            {(ownAnswer || multiple) && (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  send();
                }}
              >
                {ownAnswer && (
                  <FormField label={texts.own}>
                    <TextField
                      value={text}
                      disabled={disabled}
                      autoComplete="off"
                      onChange={(event) => setText(event.currentTarget.value)}
                    />
                  </FormField>
                )}
                <Button type="submit" disabled={disabled || !ready}>
                  {multiple ? texts.sendChoices : texts.send}
                </Button>
              </form>
            )}
          </FocusArea>
        )}
      </div>
    );
  },
);
