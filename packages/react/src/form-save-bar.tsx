'use client';

import { forwardRef, useId } from 'react';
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
  onDiscard: () => void;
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
    onDiscard,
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
        </span>
      </span>
      <div>
        <Button disabled={!dirty || saving} aria-disabled={ariaDisabled} onClick={onDiscard}>
          {texts.discardLabel}
        </Button>
        <Button
          variant="primary"
          type="submit"
          form={form}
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
