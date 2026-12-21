import { forwardRef } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

export type FormSaveBarProps = Omit<ControlProps<'div'>, 'children'> & {
  form?: string;
  dirty: boolean;
  saving?: boolean;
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
    error,
    onDiscard,
    savedLabel = 'All changes saved',
    unsavedLabel = 'Unsaved changes',
    savingLabel = 'Saving changes…',
    discardLabel = 'Discard',
    saveLabel = 'Save',
    className,
    ...props
  },
  ref,
) {
  const state = saving ? 'saving' : !dirty ? 'saved' : error ? 'error' : 'unsaved';
  const messages = { saving: savingLabel, saved: savedLabel, unsaved: unsavedLabel, error };

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-form-save-bar', className)}
      data-state={state}
    >
      <span role="status">{messages[state]}</span>
      <div>
        <Button disabled={!dirty || saving} onClick={onDiscard}>
          {discardLabel}
        </Button>
        <Button variant="primary" type="submit" form={form} disabled={!dirty} loading={saving}>
          {saveLabel}
        </Button>
      </div>
    </div>
  );
});
