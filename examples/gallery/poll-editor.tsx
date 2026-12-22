import { useId, useRef, useState } from 'react';
import { Button, Dialog, FormField, TextField } from '@slop2gether/react';

export type PollDraft = { question: string; answers: string[] };

const empty = { question: '', answers: ['', ''] };

type PollEditorProps = {
  draft?: PollDraft;
  edit: (draft: PollDraft) => void;
  send: (draft: PollDraft) => void;
  disabled: boolean;
};

export function PollEditor({ draft = empty, edit, send, disabled }: PollEditorProps) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const question = draft.question.trim();
  const answers = draft.answers.map((answer) => answer.trim());
  const keys = answers.map((answer) => answer.toLowerCase().replace(/\s+/g, ' '));
  const errors = answers.map((answer, index) => {
    if (!answer) return index < 2 ? 'Enter an answer.' : undefined;
    if (keys.indexOf(keys[index]) !== index) return 'Use a different answer.';
  });
  const started = question || answers.some(Boolean);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          dialog.current?.showModal();
        }}
      >
        {started ? 'Edit poll' : 'New poll'}
      </button>
      <Dialog
        ref={dialog}
        aria-labelledby={title}
        stickyActions
        onKeyDown={(event) => {
          if (event.key === 'Escape') event.stopPropagation();
        }}
      >
        <form
          className="s2g-dialog-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!question || errors.some(Boolean)) {
              setSubmitted(true);
              const index = question ? 1 + errors.findIndex(Boolean) : 0;
              event.currentTarget.querySelectorAll('input')[index].focus();
              return;
            }
            dialog.current?.close();
            setSubmitted(false);
            send({ question, answers: answers.filter(Boolean) });
          }}
        >
          <h3 id={title} className="s2g-dialog-title">
            New poll
          </h3>
          <div className="s2g-dialog-body">
            <FormField
              label="Question"
              error={submitted && !question ? 'Enter a question.' : undefined}
            >
              <TextField
                required
                value={draft.question}
                onChange={(event) => edit({ ...draft, question: event.target.value })}
              />
            </FormField>
            {draft.answers.map((answer, index) => (
              <FormField
                key={index}
                label={'Answer ' + (index + 1) + (index > 1 ? ' (optional)' : '')}
                error={submitted ? errors[index] : undefined}
              >
                <TextField
                  required={index < 2}
                  value={answer}
                  onChange={(event) => {
                    const next = [...draft.answers];
                    next[index] = event.target.value;
                    edit({ ...draft, answers: next });
                  }}
                />
              </FormField>
            ))}
            {answers.length < 10 && (
              <Button
                onClick={() => {
                  edit({ ...draft, answers: [...draft.answers, ''] });
                  requestAnimationFrame(() =>
                    dialog.current?.querySelectorAll('input')[answers.length + 1]?.focus(),
                  );
                }}
              >
                Add answer
              </Button>
            )}
          </div>
          <div className="s2g-dialog-actions">
            <Button onClick={() => dialog.current?.close()}>Close</Button>
            <Button type="submit" variant="primary">
              Send poll
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
