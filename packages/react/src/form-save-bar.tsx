'use client';

import { forwardRef, useId, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const formSaveBarTexts = {
  savedLabel: 'All changes saved',
  unsavedLabel: 'Unsaved changes',
  savingLabel: 'Saving changes…',
  discardLabel: 'Discard',
  saveLabel: 'Save',
};

export type FormSaveBarProps = Omit<ControlProps<'div'>, 'children'> & {
  form?: string;
  dirty: boolean;
  saving?: boolean;
  saveDisabledReason?: string | null;
  error?: string | null;
  /** Shown below the state and announced with it. An empty string keeps its line free. */
  note?: ReactNode;
  onDiscard: () => void;
  /** Save without a form. The button then submits nothing and `form` is ignored. */
  onSave?: () => void;
  savedLabel?: string;
  unsavedLabel?: string;
  savingLabel?: string;
  discardLabel?: string;
  saveLabel?: string;
};

export const FormSaveBar = forwardRef<HTMLDivElement, FormSaveBarProps>(function FormSaveBar(
  {
    form,
    dirty,
    saving = false,
    saveDisabledReason,
    error,
    note,
    onDiscard,
    onSave,
    savedLabel,
    unsavedLabel,
    savingLabel,
    discardLabel,
    saveLabel,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('FormSaveBar', formSaveBarTexts, {
    savedLabel,
    unsavedLabel,
    savingLabel,
    discardLabel,
    saveLabel,
  });
  const reasonId = useId();
  const ariaDisabled = props['aria-disabled'];
  const reason = dirty && !saving ? saveDisabledReason?.trim() : undefined;
  const state = saving ? 'saving' : !dirty ? 'saved' : error ? 'error' : 'unsaved';
  const messages = {
    saving: texts.savingLabel,
    saved: texts.savedLabel,
    unsaved: texts.unsavedLabel,
    error,
  };

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-form-save-bar', className)}
      data-state={state}
    >
      <span role="status">
        <span>
          {messages[state]}
          {reason && (
            <span id={reasonId}>
              <br />
              {reason}
            </span>
          )}
          {note != null && typeof note !== 'boolean' && (
            <span className="s2g-form-save-note">{note}</span>
          )}
        </span>
      </span>
      <div>
        <Button disabled={!dirty || saving} aria-disabled={ariaDisabled} onClick={onDiscard}>
          {texts.discardLabel}
        </Button>
        <Button
          variant="primary"
          type={onSave ? 'button' : 'submit'}
          form={onSave ? undefined : form}
          onClick={onSave && (() => onSave())}
          disabled={!dirty || !!reason}
          aria-disabled={ariaDisabled}
          aria-describedby={reason ? reasonId : undefined}
          loading={saving}
        >
          {texts.saveLabel}
        </Button>
      </div>
    </div>
  );
});
